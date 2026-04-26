import type { Metadata } from "next";
import { UI_TEXTS } from "@/domain/constants";
import { UiTextKeyEnum } from "@/domain/enums";
import "./globals.css";

export const metadata: Metadata = {
  title: UI_TEXTS[UiTextKeyEnum.MetadataTitle],
  description: UI_TEXTS[UiTextKeyEnum.MetadataDescription],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
