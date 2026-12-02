import { ImageResponse } from 'next/og';
export function GET(request: Request) {
  const size = new URL(request.url).searchParams.get('size') === '192' ? 192 : 512;
  return new ImageResponse(
    <div
      style={{
        background: '#173D2B',
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        height: '100%',
        fontSize: size * 0.36,
        fontWeight: 700,
      }}
    >
      GA
    </div>,
    { width: size, height: size },
  );
}
