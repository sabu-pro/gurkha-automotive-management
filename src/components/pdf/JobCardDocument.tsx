import React from 'react';
import { Document, Page, Text, View, Image, StyleSheet, Font } from '@react-pdf/renderer';
import path from 'node:path';
import fs from 'node:fs';
import type { Job } from '@/lib/types';
import { formatDate } from '@/lib/validation';
const fontRoot = path.join(process.cwd(), 'public', 'fonts');
Font.register({
  family: 'Noto Sans',
  fonts: [
    { src: path.join(fontRoot, 'noto-sans-latin-400-normal.woff'), fontWeight: 400 },
    { src: path.join(fontRoot, 'noto-sans-latin-700-normal.woff'), fontWeight: 700 },
  ],
});
Font.registerHyphenationCallback((word) => [word]);
const s = StyleSheet.create({
  page: {
    paddingTop: 31,
    paddingBottom: 48,
    paddingHorizontal: 32,
    fontSize: 9,
    fontFamily: 'Noto Sans',
    color: '#24372c',
    lineHeight: 1.5,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 13 },
  brand: { lineHeight: 1.3, fontSize: 25, fontWeight: 700, color: '#173D2B', letterSpacing: 1 },
  automotive: {
    lineHeight: 1.4,
    fontSize: 12,
    color: '#B3262D',
    letterSpacing: 3,
    fontWeight: 700,
  },
  tagline: { fontSize: 6.5, letterSpacing: 1.5, marginTop: 5 },
  title: { lineHeight: 1.4, fontSize: 20, fontWeight: 700, textAlign: 'right' },
  number: { lineHeight: 1.4, fontSize: 8, textAlign: 'right', marginTop: 4 },
  address: { fontSize: 7.5, textAlign: 'right', marginTop: 7 },
  greenLine: { height: 3, backgroundColor: '#173D2B' },
  redLine: { height: 1.5, backgroundColor: '#B3262D', marginTop: 3, marginBottom: 15 },
  section: { marginBottom: 12 },
  sectionHeading: {
    backgroundColor: '#173D2B',
    color: 'white',
    fontSize: 8.5,
    fontWeight: 700,
    paddingVertical: 5,
    paddingHorizontal: 8,
  },
  row: {
    flexDirection: 'row',
    borderBottomWidth: 0.5,
    borderLeftWidth: 0.5,
    borderColor: '#b8bdb8',
  },
  cell: { padding: 7, borderRightWidth: 0.5, borderColor: '#b8bdb8', flex: 1 },
  label: { fontSize: 6.5, color: '#6b746b', marginBottom: 3 },
  value: { fontSize: 9 },
  notes: {
    borderWidth: 0.5,
    borderTopWidth: 0,
    borderColor: '#b8bdb8',
    padding: 10,
    minHeight: 106,
  },
  noteText: { fontSize: 9, lineHeight: 1.65 },
  footer: {
    position: 'absolute',
    left: 32,
    right: 32,
    bottom: 16,
    height: 20,
    lineHeight: 1.4,
    borderTopWidth: 1,
    borderColor: '#173D2B',
    paddingTop: 6,
    fontSize: 6.5,
    color: '#657363',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  watermark: { position: 'absolute', top: 280, left: 180, width: 230, opacity: 0.07 },
  logo: { width: 210, height: 75, objectFit: 'contain' },
});
function Cell({
  label,
  value,
  wide = false,
}: {
  label: string;
  value?: string | number | null;
  wide?: boolean;
}) {
  return (
    <View style={[s.cell, wide ? { flex: 2 } : {}]}>
      <Text style={s.label}>{label}</Text>
      <Text style={s.value}>
        {value === null || value === undefined || value === '' ? '—' : String(value)}
      </Text>
    </View>
  );
}
function Heading({ children }: { children: string }) {
  return (
    <Text style={s.sectionHeading} minPresenceAhead={35}>
      {children}
    </Text>
  );
}
export function JobCardDocument({
  job,
  address = '23 Whitehill Avenue, Sunshine North',
}: {
  job: Job;
  address?: string;
}) {
  const c = job.customer_snapshot,
    v = job.vehicle_snapshot,
    logo = path.join(process.cwd(), 'public/branding/gurkha-logo.png'),
    watermark = path.join(process.cwd(), 'public/branding/khukuri-watermark.png');
  return (
    <Document title={`Gurkha Automotive Job Card ${job.job_number}`} author="Gurkha Automotive">
      <Page size="A4" style={s.page} wrap>
        {fs.existsSync(watermark) && (
          <Image
            aria-label="Original crossed Khukuri watermark"
            src={watermark}
            style={s.watermark}
            fixed
          />
        )}
        <View fixed>
          <View style={s.header}>
            <View>
              {fs.existsSync(logo) ? (
                <Image aria-label="Gurkha Automotive original logo" src={logo} style={s.logo} />
              ) : (
                <>
                  <Text style={s.brand}>GURKHA</Text>
                  <Text style={s.automotive}>AUTOMOTIVE</Text>
                  <Text style={s.tagline}>SERVICE • REPAIR • MAINTAIN</Text>
                </>
              )}
            </View>
            <View>
              <Text style={s.title}>JOB CARD</Text>
              <Text style={s.number}>{job.job_number}</Text>
              <Text style={s.address}>
                {address}
                {'\n'}Phone: 0422 960 735
              </Text>
            </View>
          </View>
          <View style={s.greenLine} />
          <View style={s.redLine} />
        </View>
        <View style={s.section} wrap={false}>
          <Heading>SECTION 1 — CUSTOMER DETAILS</Heading>
          <View style={s.row}>
            <Cell label="CUSTOMER NAME" value={c.full_name} wide />
            <Cell label="PHONE" value={c.phone} />
          </View>
          <View style={s.row}>
            <Cell
              label="ADDRESS / EMAIL"
              value={[c.address, c.email].filter(Boolean).join('  /  ')}
            />
          </View>
        </View>
        <View style={s.section} wrap={false}>
          <Heading>SECTION 2 — VEHICLE DETAILS</Heading>
          <View style={s.row}>
            <Cell label="REGISTRATION" value={v.registration} />
            <Cell label="MAKE" value={v.make} />
            <Cell label="MODEL" value={v.model} />
            <Cell label="YEAR" value={v.year} />
          </View>
          <View style={s.row}>
            <Cell label="VIN / CHASSIS NO." value={v.vin} wide />
            <Cell label="ODOMETER (KM)" value={job.odometer.toLocaleString('en-AU')} />
            <Cell label="FUEL LEVEL" value={job.fuel_level} />
            <Cell label="DATE IN" value={formatDate(job.date_in)} />
          </View>
        </View>
        <View style={s.section}>
          <Heading>SECTION 3 — CUSTOMER REQUEST / REPORTED FAULTS</Heading>
          <View style={s.notes}>
            <Text style={s.noteText} orphans={3} widows={3}>
              {job.customer_request}
            </Text>
          </View>
        </View>
        <View style={s.section}>
          <Heading>SECTION 4 — JOB DONE / TECHNICIAN NOTES</Heading>
          <View style={s.notes}>
            <Text style={s.noteText} orphans={3} widows={3}>
              {job.technician_notes || ' '}
            </Text>
          </View>
        </View>
        <View style={s.section} wrap={false}>
          <Heading>SECTION 5 — JOB COMPLETION</Heading>
          <View style={s.row}>
            <Cell label="TECHNICIAN" value={job.technician_name} />
            <Cell label="DATE COMPLETED" value={formatDate(job.completed_date)} />
          </View>
        </View>
        <View style={s.footer} fixed>
          <Text>GURKHA AUTOMOTIVE · SERVICE • REPAIR • MAINTAIN</Text>
        </View>
        <Text
          fixed
          style={{
            position: 'absolute',
            bottom: 23,
            right: 32,
            width: 250,
            fontSize: 6.5,
            lineHeight: 1.4,
            textAlign: 'right',
            color: '#657363',
          }}
          render={({ pageNumber, totalPages }) =>
            `${job.job_number} · ${pageNumber > 1 ? 'Continuation · ' : ''}Page ${pageNumber} of ${totalPages}`
          }
        />
      </Page>
    </Document>
  );
}
