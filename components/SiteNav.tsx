import { brand, nav } from '@/lib/config'
import styles from './sections/Sections.module.css'

export default function SiteNav() {
  return (
    <nav className={styles.nav} aria-label="ניווט ראשי">
      <div className={styles.navInner}>
        <span className={styles.navBrand}>{brand.name} 🌸</span>
        <ul className={styles.navLinks}>
          {nav.links.map((l) => (
            <li key={l.href}>
              <a href={l.href}>{l.label}</a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  )
}
