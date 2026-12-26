import { Button } from "../ui/button";

const InstagramIcon = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    {...props}
  >
    <g
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8A4 4 0 0 1 16 11.37m1.5-4.87h.01" />
    </g>
  </svg>
);

const TiktokIcon = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 640 640"
    {...props}
  >
    <path
      fill="currentColor"
      d="M544.5 273.9c-44 .1-87-13.6-122.8-39.2v178.7c0 33.1-10.1 65.4-29 92.6s-45.6 48-76.6 59.6s-64.8 13.5-96.9 5.3s-60.9-25.9-82.7-50.8s-35.3-56-39-88.9s2.9-66.1 18.6-95.2s40-52.7 69.6-67.7s62.9-20.5 95.7-16v89.9c-15-4.7-31.1-4.6-46 .4s-27.9 14.6-37 27.3s-14 28.1-13.9 43.9s5.2 31 14.5 43.7s22.4 22.1 37.4 26.9s31.1 4.8 46-.1s28-14.4 37.2-27.1s14.2-28.1 14.2-43.8V64h88c-.1 7.4.6 14.9 1.9 22.2c3.1 16.3 9.4 31.9 18.7 45.7s21.3 25.6 35.2 34.6c19.9 13.1 43.2 20.1 67 20.1V274z"
    />
  </svg>
);

const WhatsAppIcon = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="currentColor"
    {...props}
  >
    <path
      fillRule="evenodd"
      d="M12 1a11 11 0 1 1-5.3 20.64L.8 23.2l1.58-5.76A11 11 0 0 1 12 1Zm0 1.9a9.1 9.1 0 0 0-7.8 13.8l.21.35-.93 3.44 3.53-.93.33.2A9.1 9.1 0 1 0 12 2.9Z"
    />
    <path d="M8.35 6.8c-.3 0-.6.1-.86.4-.32.34-1.12 1.1-1.12 2.65 0 1.56 1.14 3.07 1.3 3.28.16.22 2.23 3.42 5.43 4.66 2.65 1.04 3.2.72 3.78.67.58-.06 1.87-.77 2.13-1.51.27-.74.27-1.38.19-1.51-.08-.14-.3-.22-.62-.38l-2.18-1.04c-.3-.11-.51-.16-.72.16-.22.32-.83 1.04-1.02 1.25-.18.21-.37.24-.69.08a8.7 8.7 0 0 1-4.37-3.83c-.18-.32 0-.49.14-.64.3-.32.64-.78.8-1.1.11-.21.05-.4-.03-.55L9.55 7.2c-.16-.39-.36-.4-.63-.4Z" />
  </svg>
);

const socials = [
  {
    label: "Instagram",
    url: "https://www.instagram.com/lunaloop_id/",
    Icon: InstagramIcon,
    handle: "@lunaloop_id",
    description: "Lihat motif terbaru atau kirim DM untuk kolaborasi.",
  },
  {
    label: "TikTok",
    url: "https://www.tiktok.com/@lunaloop_id",
    Icon: TiktokIcon,
    handle: "@lunaloop_id",
    description: "Lihat cara pemain memakai cover di lapangan.",
  },
];

export const contactLinks = [
  {
    label: "WhatsApp",
    url: "https://wa.me/62895338900990",
    Icon: WhatsAppIcon,
    handle: "+62 895 3389 00990",
    description: "Tanya ukuran cover, stok, atau status pesanan.",
  },
  ...socials,
];

export default function SocialLinks({ className = "", withWhatsApp = false }) {
  const links = withWhatsApp ? contactLinks : socials;
  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {links.map(({ label, url, Icon }) => (
        <Button
          key={url}
          asChild
          variant="ghost"
          size="icon"
          className="size-11 rounded-full border border-outline"
        >
          <a href={url} aria-label={label}>
            <Icon className="size-5" aria-hidden="true" />
          </a>
        </Button>
      ))}
    </div>
  );
}
