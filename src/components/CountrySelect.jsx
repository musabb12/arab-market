import React from 'react'
import { useTranslation } from 'react-i18next'
import { COUNTRY_LIST, countryLabel } from '../data/countries.js'

// Select with flag emoji + localized country name. `value` is the canonical
// English name stored in the order/address payload.
export default function CountrySelect({ value, onChange, className = '' }) {
  const { i18n } = useTranslation()
  const lang = i18n.language
  return (
    <select value={value} onChange={onChange} className={className}>
      {COUNTRY_LIST.map((c) => (
        <option key={c.code} value={c.en}>
          {c.flag} {countryLabel(c, lang)}
        </option>
      ))}
    </select>
  )
}
