// Isolated synthetic preview. No environment files, credentials, or remote database access.
import { build } from 'esbuild';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { resolve, extname } from 'node:path';
const root = process.cwd();
await mkdir('output/design', { recursive: true });
const mocks = {
  'next/link': `import React from 'react'; export default function Link(p){return React.createElement('a',p)}`,
  'next/image': `import React from 'react'; export default function Image({priority,unoptimized,...p}){return React.createElement('img',p)}`,
  'next/navigation': `export const usePathname=()=>location.pathname; export const useRouter=()=>({push:p=>location.href=p,refresh:()=>{}}); export const redirect=()=>{}; export const notFound=()=>{};`,
  'node:crypto': `export const randomUUID=()=>crypto.randomUUID();`,
  '@/lib/config': `export const configured=()=>true;`,
};
const fixture = `
export const customers = ['Alex Morgan','Sam Taylor','Jamie Chen'].map((full_name,i)=>({id:'00000000-0000-4000-8000-00000000000'+i,full_name,phone:'0400 000 00'+i,email:'demo'+i+'@example.test',address:'Synthetic address',reminder_consent:i!==1,created_at:'2026-12-01',archived_at:null}));
export const vehicles=customers.map((c,i)=>({id:'00000000-0000-4000-8000-00000000001'+i,customer_id:c.id,customers:c,registration:['DEMO01','DEMO02','DEMO03'][i],registration_state:'VIC',make:['Toyota','Mazda','Ford'][i],model:['Corolla','CX-5','Ranger'][i],year:2021,odometer:48200+i*12300,vin:null,fuel_level:'Half'}));
const jobs=customers.map((c,i)=>({id:'00000000-0000-4000-8000-00000000002'+i,job_number:'GA-2026-00'+(48+i),customer_id:c.id,vehicle_id:vehicles[i].id,customer_snapshot:c,vehicle_snapshot:vehicles[i],odometer:vehicles[i].odometer,date_in:'2026-12-03',status:['In Progress','Pending','Completed'][i],customer_request:'Scheduled service and brake inspection',technician_notes:'Inspect brakes and replace engine oil.',technician_name:'Workshop staff',version:1,completed_date:i===2?'2026-12-03':null,next_service_date:'2027-06-03'}));
const reminders=customers.map((c,i)=>({id:'reminder-'+i,customers:c,vehicles:vehicles[i],scheduled_date:'2026-12-10',status:'Pending',attempts:0,retry_safe:false}));
export async function staff(){return {profile:{full_name:'Alex',role:'admin'},client:{from(table){let rows=location.search.includes('empty=1')?[]:({customers,vehicles,job_cards:jobs,service_reminders:reminders})[table]||[];let single=false;const q=new Proxy({}, {get(_,key){if(key==='then')return done=>Promise.resolve(done({data:single?rows[0]:rows,count:rows.length,error:null}));return (...args)=>{if(key==='single'||key==='maybeSingle')single=true;if(key==='eq')rows=rows.filter(r=>r[args[0]]===args[1]);if(key==='in')rows=rows.filter(r=>args[1].includes(r[args[0]]));return q}}});return q},rpc:async()=>({data:[],error:null})}}}
`;
mocks['@/lib/auth'] = fixture;
const actions = `export const manageRecord=async()=>({success:'Synthetic action only.'}); export const reviewRecord=async(table,id)=>({review:{record:id,label:'Synthetic preview record',vehicles:[],jobs:[],reminders:[]}}); export const logout=async()=>{}; export const login=async()=>({error:'Synthetic preview: sign in is disabled.'}); export const resetPassword=login; export const updatePassword=login; export const saveCustomer=login; export const saveVehicle=login; export const archiveRecord=login; export const saveJob=login; export const correctJob=login; export const completeJob=login; export const reminderAction=login; export const changeReminder=login; export const changeStaff=login;`;
const entry = `import React from 'react'; import {createRoot} from 'react-dom/client'; import {Shell} from '@/components/Shell';
import Dashboard from '@/app/(workshop)/dashboard/page'; import Customers from '@/app/(workshop)/customers/page'; import Vehicles from '@/app/(workshop)/vehicles/page'; import Login from '@/app/login/page';
import History from '@/app/(workshop)/history/page'; import Reminders from '@/app/(workshop)/reminders/page'; import NewJob from '@/app/(workshop)/job-cards/new/page'; import Customer from '@/app/(workshop)/customers/[id]/page'; import Vehicle from '@/app/(workshop)/vehicles/[id]/page'; import Job from '@/app/(workshop)/job-cards/[id]/page'; import Loading from '@/app/(workshop)/loading'; import ErrorPage from '@/app/(workshop)/error'; import {customers,vehicles} from '@/lib/auth';
import {CustomerForm,VehicleForm} from '@/components/RecordForms'; import {PageHeading} from '@/components/ui';
const path=location.pathname; const pages={'/dashboard':Dashboard,'/customers':Customers,'/vehicles':Vehicles,'/login':Login,'/history':History,'/reminders':Reminders,'/job-cards/new':NewJob};
const page=path==='/customers/new'?<><PageHeading title="Add customer"/><CustomerForm/></>:path==='/vehicles/new'?<><PageHeading title="Add vehicle"/><VehicleForm customers={customers}/></>:path==='/loading'?<Loading/>:path==='/error'?<ErrorPage error={new Error('Preview')} reset={()=>location.reload()}/>:await (pages[path]||(path.startsWith('/customers/')?Customer:path.startsWith('/vehicles/')?Vehicle:path.startsWith('/job-cards/')?Job:Dashboard))({searchParams:Promise.resolve(Object.fromEntries(new URLSearchParams(location.search))),params:Promise.resolve({id:path.split('/').pop()})});
createRoot(document.getElementById('root')).render(path==='/login'?page:<Shell name="Alex Morgan" role="admin">{page}</Shell>);`;
await build({
  stdin: { contents: entry, resolveDir: root, loader: 'tsx' },
  outfile: 'output/design/preview.js',
  bundle: true,
  define: {
    'process.env': '{}',
    'process.env.EMAIL_DELIVERY_ENABLED': '"false"',
    'process.env.EMAIL_TEST_MODE': '"true"',
  },
  format: 'esm',
  jsx: 'automatic',
  plugins: [
    {
      name: 'isolated-fixtures',
      setup(b) {
        b.onResolve(
          { filter: /^(node:crypto|next\/|@\/lib\/auth|@\/lib\/config|@\/app\/.*actions)/ },
          (a) => ({
            path: a.path,
            namespace: 'fixture',
          }),
        );
        b.onLoad({ filter: /.*/, namespace: 'fixture' }, (a) => ({
          contents: mocks[a.path] || actions,
          loader: 'jsx',
          resolveDir: root,
        }));
      },
    },
  ],
});
const css = (await readFile('src/app/globals.css', 'utf8')).replace("@import 'tailwindcss';", '');
await writeFile('output/design/preview.css', css);
createServer(async (req, res) => {
  try {
    const path = new URL(req.url, 'http://localhost').pathname;
    let file;
    if (path === '/preview.js' || path === '/preview.css')
      file = resolve('output/design', '.' + path);
    else if (path.startsWith('/branding/') || path.startsWith('/fonts/'))
      file = resolve('public', '.' + path);
    if (file) {
      if (!file.startsWith(root)) throw Error();
      res.setHeader(
        'Content-Type',
        {
          '.js': 'text/javascript',
          '.css': 'text/css',
          '.png': 'image/png',
          '.woff2': 'font/woff2',
        }[extname(file)] || 'application/octet-stream',
      );
      res.end(await readFile(file));
    } else {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.end(
        '<!doctype html><html lang="en-AU"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Gurkha · Synthetic design preview</title><link rel="stylesheet" href="/preview.css"><div style="padding:8px 12px;background:#fff7df;color:#59451a;font:12px Arial;position:fixed;bottom:0;right:0;z-index:100;max-width:100%">Synthetic preview - No customer data - Saving disabled</div><div id="root"></div><script type="module" src="/preview.js"></script></html>',
      );
    }
  } catch {
    res.statusCode = 404;
    res.end('Not found');
  }
}).listen(3001, '127.0.0.1', () =>
  console.log('Synthetic preview: http://127.0.0.1:3001/dashboard'),
);
