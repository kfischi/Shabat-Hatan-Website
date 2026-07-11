import { brand } from '@/lib/config'
import styles from './sections/Sections.module.css'

export default function WhatsAppFloat() {
  const url = `https://wa.me/${brand.whatsappNumber}?text=${encodeURIComponent('היי ערדית, אשמח לעזרה במציאת מתחם לשבת חתן 🌸')}`
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={styles.waFloat}
      aria-label="פתחו שיחה בוואטסאפ"
    >
      💬
    </a>
  )
}
