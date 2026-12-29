import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowUpRight, Plus, Trash2 } from 'lucide-react'
import { DataState, Empty, Field, PageHeader, Pagination, Panel } from '@/components/shared'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { apiRequest, queryPath, useApi } from '@/lib/api'
import { departmentName, getLanguage, localized, t } from '@/lib/i18n'
import type { Category } from '@/lib/types'
import type { DisplayBrand } from '@/store/types'
import { BrandLogo } from '@/store/images'
import french from '@/locales/fr.json'

type Resource = 'categories' | 'brands' | 'customers'

function useAdminWrite(path: string, method: string) {
  const cache = useQueryClient()
  return useMutation({
    mutationFn: (data?: FormData) => apiRequest(path, { method, body: data && JSON.stringify(Object.fromEntries(data)) }),
    onSuccess: () => cache.invalidateQueries({ predicate: ({ queryKey }) => /^\/(shop|admin)\//.test(String(queryKey[0])) }),
  })
}

export function RemoveRecord({ path, name }: { path: string; name: string }) {
  const [open, setOpen] = useState(false)
  const remove = useAdminWrite(path, 'DELETE')
  return <Dialog open={open} onOpenChange={(next) => { remove.reset(); setOpen(next) }}>
    <DialogTrigger asChild><Button size="icon-sm" variant="ghost" title={t('Delete')} aria-label={t('Delete')}><Trash2 size={16} /></Button></DialogTrigger>
    <DialogContent>
      <DialogTitle>{t('Confirm deletion')}</DialogTitle>
      <DialogDescription>{t('Delete {{name}}? This cannot be undone.', { name })}</DialogDescription>
      {remove.error && <p className="store-error" role="alert">{remove.error.message}</p>}
      <div className="heading-actions">
        <DialogClose asChild><Button variant="outline">{t('Cancel')}</Button></DialogClose>
        <Button variant="destructive" disabled={remove.isPending} onClick={() => remove.mutate(undefined, { onSuccess: () => setOpen(false) })}>{t('Delete')}</Button>
      </div>
    </DialogContent>
  </Dialog>
}

export function RecordEditor({ resource, category }: { resource: Resource; category?: Category }) {
  const [open, setOpen] = useState(false)
  const save = useAdminWrite('/admin/' + resource + (category ? '/' + category.category_id : ''), category ? 'PUT' : 'POST')
  const labels = { brands: 'Add brand', categories: 'Add category', customers: 'Add shopper' }
  const title = t(category ? 'Edit category' : labels[resource])
  return <Dialog open={open} onOpenChange={(next) => { save.reset(); setOpen(next) }}>
    <DialogTrigger asChild><Button size="sm" variant={category ? 'outline' : 'default'}>{!category && <Plus />}{title}</Button></DialogTrigger>
    <DialogContent className="record-editor">
      <DialogTitle>{title}</DialogTitle>
      <DialogDescription>{t(resource === 'customers' ? 'Create a shopper without leaving the admin workspace.' : 'Only unused custom entries can be deleted.')}</DialogDescription>
      <form className="admin-form" onSubmit={(event) => {
        event.preventDefault()
        save.mutate(new FormData(event.currentTarget), { onSuccess: () => setOpen(false) })
      }}>
        <Field label={t(resource === 'categories' ? 'English name' : resource === 'brands' ? 'Brand name' : 'Name')}>
          <Input name="name" required minLength={2} maxLength={80} defaultValue={category?.name} />
        </Field>
        {resource === 'categories' && <Field label={t('French name')}>
          <Input name="name_fr" required minLength={2} maxLength={80} defaultValue={category?.name_fr ?? french[category?.name as keyof typeof french] ?? ''} />
        </Field>}
        {resource === 'brands' && <>
          <Field label={t('English description')}><textarea name="en" required minLength={2} maxLength={1000} /></Field>
          <Field label={t('French description')}><textarea name="fr" required minLength={2} maxLength={1000} /></Field>
        </>}
        {resource === 'customers' && <>
          <Field label={t('Email')}><Input name="email" type="email" autoComplete="off" required maxLength={254} /></Field>
          <Field label={t('Password')}><Input name="password" type="password" autoComplete="new-password" required minLength={10} maxLength={128} /></Field>
        </>}
        {save.error && <p className="store-error" role="alert">{save.error.message}</p>}
        <Button type="submit" disabled={save.isPending}>{t('Save')}</Button>
      </form>
    </DialogContent>
  </Dialog>
}

type Scope = Exclude<Resource, 'customers'>
function Directory({ scope }: { scope: Scope }) {
  const brands = scope === 'brands'
  const query = useApi<(DisplayBrand | Category)[]>(brands ? '/admin/brands' : '/shop/categories')
  const [search, setSearch] = useState('')
  const [descending, setDescending] = useState(false)
  const [source, setSource] = useState('')
  const [current, setPage] = useState(1)
  const label = (item: Category | DisplayBrand) => 'slug' in item ? item.name : departmentName(item)
  const identifier = (item: Category | DisplayBrand) => 'slug' in item ? item.slug : item.category_id
  return <Panel title={t(brands ? 'Brand profiles' : 'Store departments')} action={<RecordEditor resource={scope} />}>
    <div className="filter-bar compact-filters" onChange={() => setPage(1)}>
      <Field label={t(brands ? 'Search brands' : 'Search categories')}><Input type="search" value={search} onChange={(e) => setSearch(e.target.value)} maxLength={100} /></Field>
      <Field label={t('Source')}><select value={source} onChange={(e) => setSource(e.target.value)}>
        <option value="">{t('All sources')}</option><option value="base">{t('Original catalog')}</option><option value="custom">{t('Custom')}</option>
      </select></Field>
      <Field label={t('Sort by')}><select value={descending ? 'desc' : 'asc'} onChange={(e) => setDescending(e.target.value === 'desc')}>
        <option value="asc">{t('Name A–Z')}</option><option value="desc">{t('Name Z–A')}</option>
      </select></Field>
    </div>
    <DataState query={query}>{(items) => {
      const found = items.filter((item) => (!source || Boolean(item.custom) === (source === 'custom')) &&
        [label(item), item.name, identifier(item)].some((value) => value.toLowerCase().includes(search.trim().toLowerCase())))
        .sort((a, b) => label(a).localeCompare(label(b), getLanguage()) * (descending ? -1 : 1))
      const page = Math.min(current, Math.max(1, Math.ceil(found.length / 10)))
      const rows = found.slice((page - 1) * 10, page * 10)
      return rows.length ? <>
        <div className="table-wrap"><table className="data-table">
          <thead><tr><th scope="col">{t(brands ? 'Brand' : 'Category')}</th><th scope="col">{t(brands ? 'Description' : 'Business ID')}</th>
            {brands && <th scope="col">{t('Products')}</th>}<th scope="col">{t('Actions')}</th></tr></thead>
          <tbody>{rows.map((item) => <tr key={identifier(item)}>
            {'slug' in item ? <>
              <td><div className="table-brand"><BrandLogo name={item.name} logo={item.logo} /><strong>{item.name}</strong></div></td>
              <td>{localized(item.description, '')}</td><td>{item.product_count}</td>
            </> : <><th scope="row">{label(item)}</th><td>{item.category_id}</td></>}
            <td><div className="table-brand">
              {'slug' in item ? <Link className="text-link" to={`/admin/store/brands/${item.slug}`}>{t('Edit brand')}</Link> : <RecordEditor resource="categories" category={item} />}
              <Link className="text-link" to={queryPath('/admin/store/products', { [brands ? 'brand' : 'category_id']: identifier(item) })}>{t('View products')}<ArrowUpRight size={14} /></Link>
              {item.custom && <RemoveRecord path={`/admin/${scope}/${identifier(item)}`} name={item.name} />}
            </div></td>
          </tr>)}</tbody>
        </table></div>
        <Pagination page={{ items: rows, total: found.length, page, page_size: 10 }} onPage={setPage} />
      </> : <Empty title={t(brands ? 'No brands found' : 'No categories found')} />
    }}</DataState>
  </Panel>
}

export function TaxonomyPage({ scope }: { scope?: Scope }) {
  return <>
    <PageHeader title={t(scope === 'categories' ? 'Categories' : scope === 'brands' ? 'Brands' : 'Categories & Brands')}
      description={t(scope === 'categories' ? 'Manage bilingual departments and open their storefront inventory.' : 'Browse and edit commercial brand profiles.')} />
    {scope !== 'brands' && <Directory scope="categories" />}
    {scope !== 'categories' && <Directory scope="brands" />}
  </>
}
