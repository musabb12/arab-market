import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useStore } from '../../context/StoreContext.jsx'
import { SectionTitle, Card, Table, Badge, Button, Modal, Field, TextInput, Toggle, Empty, Select } from '../ui.jsx'
import Icon from '../../components/Icons.jsx'
import { ADMIN_PERMISSIONS } from '../../data/siteDefaults.js'

const COUNTRIES = [
  'SA', 'AE', 'KW', 'QA', 'BH', 'OM', 'EG', 'JO', 'LB', 'IQ', 'MA', 'DZ', 'TN',
  'SD', 'SY', 'LY', 'YE', 'PS',
  'TR', 'US', 'GB', 'FR', 'DE', 'IN', 'PK', 'PH', 'ID', 'MY', 'OTHER'
]

const emptyForm = {
  name: '', username: '', password: '', role: 'manager', country: 'SA', phone: '', email: '',
  permissions: ['dashboard', 'catalog', 'sales', 'customers'], active: true
}

export default function AdminUsers() {
  const { t } = useTranslation()
  const { siteData, updateSite, adminSession, toast } = useStore()
  const { adminUsers } = siteData
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)

  const save = (e) => {
    e.preventDefault()
    if (!form.username || (!form.password && !editing)) return
    if (editing) {
      updateSite((prev) => ({
        ...prev,
        adminUsers: prev.adminUsers.map((u) =>
          u.id === editing.id ? { ...u, ...form, password: form.password || u.password } : u
        )
      }))
    } else {
      const id = `a${Date.now().toString().slice(-4)}`
      updateSite((prev) => ({ ...prev, adminUsers: [...prev.adminUsers, { id, ...form }] }))
    }
    toast(t('admin.common.saved'))
    setOpen(false)
    setEditing(null)
  }

  const startEdit = (u) => {
    setEditing(u)
    setForm({
      name: u.name || '',
      username: u.username || '',
      password: '',
      role: u.role || 'manager',
      country: u.country || 'SA',
      phone: u.phone || '',
      email: u.email || '',
      permissions: Array.isArray(u.permissions) ? u.permissions : emptyForm.permissions,
      active: u.active !== false
    })
    setOpen(true)
  }

  const remove = (u) => {
    if (u.id === adminSession?.id || u.username === adminSession?.username) return
    updateSite((prev) => ({ ...prev, adminUsers: prev.adminUsers.filter((x) => x.id !== u.id) }))
    toast(t('admin.common.delete'), 'info')
  }

  const move = (i, dir) => {
    const j = i + dir
    if (j < 0 || j >= adminUsers.length) return
    const a = [...adminUsers]
    ;[a[i], a[j]] = [a[j], a[i]]
    updateSite((prev) => ({ ...prev, adminUsers: a }))
  }

  const toggle = (id, active) => {
    updateSite((prev) => ({ ...prev, adminUsers: prev.adminUsers.map((u) => (u.id === id ? { ...u, active } : u)) }))
    toast(active ? t('admin.common.active') : t('admin.common.inactive'))
  }

  const togglePerm = (key) =>
    setForm((f) => ({
      ...f,
      permissions: f.permissions.includes(key) ? f.permissions.filter((p) => p !== key) : [...f.permissions, key]
    }))

  const roleTone = { superadmin: 'purple', admin: 'purple', manager: 'blue', support: 'green' }
  const isSelf = (u) => u.id === adminSession?.id || u.username === adminSession?.username

  return (
    <div>
      <SectionTitle
        title={t('admin.adminUsers.title')}
        subtitle={t('admin.adminUsers.subtitle')}
        actions={<Button onClick={() => { setEditing(null); setForm(emptyForm); setOpen(true) }}><Icon name="plus" size={15} /> {t('admin.adminUsers.add')}</Button>}
      />

      <Card className="overflow-hidden">
        {adminUsers.length === 0 ? <Empty icon="shield" title={t('admin.adminUsers.empty')} /> : (
          <Table
            head={[
              '#',
              t('admin.common.name'),
              t('admin.common.username'),
              t('admin.common.role'),
              t('admin.adminUsers.country'),
              t('admin.adminUsers.phone'),
              t('admin.adminUsers.perms'),
              t('admin.common.status'),
              t('admin.common.actions')
            ]}
          >
            {adminUsers.map((u, i) => (
              <tr key={u.id} className="hover:bg-slate-50/50">
                <td className="px-3 py-3">
                  <div className="flex flex-col gap-0.5">
                    <button onClick={() => move(i, -1)} disabled={i === 0} className="p-0.5 rounded hover:bg-slate-100 text-slate-400 disabled:opacity-30">
                      <Icon name="chevronDown" size={12} className="rotate-180" />
                    </button>
                    <button onClick={() => move(i, 1)} disabled={i === adminUsers.length - 1} className="p-0.5 rounded hover:bg-slate-100 text-slate-400 disabled:opacity-30">
                      <Icon name="chevronDown" size={12} />
                    </button>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-600 text-white text-sm font-bold">{u.name?.[0] || u.username[0]}</span>
                    <div className="min-w-0">
                      <p className="font-semibold text-midnight-900 truncate">{u.name}</p>
                      {u.email && <p className="text-[11px] text-slate-400 truncate" dir="ltr">{u.email}</p>}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 font-mono text-sm text-slate-600">{u.username}</td>
                <td className="px-4 py-3"><Badge tone={roleTone[u.role] || 'gray'}>{t(`admin.roles.${u.role}`, { defaultValue: u.role })}</Badge></td>
                <td className="px-4 py-3 text-sm text-slate-600">{u.country ? t(`admin.countries.${u.country}`, { defaultValue: u.country }) : '—'}</td>
                <td className="px-4 py-3 text-sm text-slate-600" dir="ltr">{u.phone || '—'}</td>
                <td className="px-4 py-3">
                  {u.role === 'superadmin' ? (
                    <Badge tone="purple">{t('admin.adminUsers.allPerms')}</Badge>
                  ) : (
                    <span className="text-xs text-slate-500">{(u.permissions || []).length} / {ADMIN_PERMISSIONS.length}</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  {isSelf(u) ? (
                    <Badge tone="blue">{t('admin.common.you')}</Badge>
                  ) : (
                    <Toggle checked={u.active !== false} onChange={(v) => toggle(u.id, v)} />
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    <button onClick={() => startEdit(u)} className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 hover:text-brand-600" title={t('admin.common.edit')}>
                      <Icon name="edit" size={15} />
                    </button>
                    {!isSelf(u) && u.role !== 'superadmin' && (
                      <button onClick={() => remove(u)} className="p-2 rounded-xl hover:bg-red-50 text-slate-500 hover:text-red-600" title={t('admin.common.delete')}>
                        <Icon name="trash" size={15} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Card>

      <Modal open={open} onClose={() => { setOpen(false); setEditing(null) }} title={editing ? t('admin.adminUsers.editTitle') : t('admin.adminUsers.add')}>
        <form onSubmit={save} className="space-y-4">
          <Field label={t('admin.common.name')}><TextInput value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label={t('admin.common.username')}><TextInput value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required disabled={Boolean(editing)} /></Field>
            <Field label={editing ? t('admin.adminUsers.passwordKeep') : t('admin.common.password')}>
              <TextInput type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required={!editing} placeholder={editing ? '••••••••' : ''} />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label={t('admin.adminUsers.email')}>
              <TextInput type="email" dir="ltr" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </Field>
            <Field label={t('admin.adminUsers.phone')}>
              <TextInput dir="ltr" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+9665XXXXXXXX" />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label={t('admin.common.role')}>
              <Select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="admin">{t('admin.roles.admin')}</option>
                <option value="manager">{t('admin.roles.manager')}</option>
                <option value="support">{t('admin.roles.support')}</option>
              </Select>
            </Field>
            <Field label={t('admin.adminUsers.country')}>
              <Select value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })}>
                {COUNTRIES.map((c) => (
                  <option key={c} value={c}>{t(`admin.countries.${c}`, { defaultValue: c })}</option>
                ))}
              </Select>
            </Field>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-700 mb-2">{t('admin.adminUsers.permsTitle')}</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {ADMIN_PERMISSIONS.map((p) => (
                <button
                  type="button"
                  key={p}
                  onClick={() => togglePerm(p)}
                  className={`rounded-xl border px-3 py-2.5 text-xs font-semibold text-start transition-colors ${
                    form.permissions.includes(p)
                      ? 'border-brand-600 bg-brand-50 text-brand-700'
                      : 'border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <span className={`me-1.5 inline-block h-1.5 w-1.5 rounded-full ${form.permissions.includes(p) ? 'bg-brand-600' : 'bg-slate-300'}`} />
                  {t(`admin.perms.${p}`)}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-slate-100 p-3">
            <span className="text-sm font-semibold text-midnight-900">{t('admin.common.active')}</span>
            <Toggle checked={form.active !== false} onChange={(v) => setForm({ ...form, active: v })} />
          </div>
          <div className="flex justify-end pt-2 border-t border-slate-100"><Button type="submit">{editing ? t('admin.common.save') : t('admin.adminUsers.create')}</Button></div>
        </form>
      </Modal>
    </div>
  )
}
