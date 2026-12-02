import Image from 'next/image';

/** Original supplied artwork, cropped without altering its colours or proportions. */
export function BrandLogo() {
  return (
    <Image
      src="/branding/gurkha-logo-ui.png"
      alt="Gurkha Automotive"
      width={522}
      height={137}
      className="brand-logo"
      priority
    />
  );
}
