import { useTranslations } from "next-intl"
import Link from "next/link";

export default function NotFoundComponent() {
  const t = useTranslations("notFound");

  return (
    <div>
      <h1>{t("title")}</h1>
      <p>{t("message")}</p>
      <Link href="/">{t("goToHome")}</Link>
    </div>
  )
}
