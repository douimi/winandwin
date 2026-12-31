'use client'

import { Button, cn } from '@winandwin/ui'
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Download, Lock, Search, X } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { EmptyState } from '@/components/app-ui'
import { formatNumber } from './format'
import { type Lang, UI_TEXT } from './text'

const FIELD =
  'h-11 rounded-lg border border-input bg-card text-[15px] sm:h-10 sm:text-sm focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40'

export function SearchField({
  label,
  value,
  onChange,
  lang,
  className,
}: { label: string; value: string; onChange: (value: string) => void; lang: Lang; className?: string }) {
  return (
    <div className={cn('relative min-w-0', className)}>
      <Search aria-hidden="true" className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <input
        type="text"
        inputMode="search"
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={cn(FIELD, 'w-full pl-9 pr-11 placeholder:text-muted-foreground')}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label={UI_TEXT[lang].clearSearch}
          className="absolute right-0 top-0 inline-flex h-full w-11 items-center justify-center text-muted-foreground hover:text-foreground"
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  )
}

export function SelectField<T extends string>({
  label,
  value,
  options,
  onChange,
  disabled,
  className,
}: {
  label: string
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
  disabled?: boolean
  className?: string
}) {
  return (
    <select
      aria-label={label}
      value={value}
      disabled={disabled}
      onChange={(event) => onChange(event.target.value as T)}
      className={cn(FIELD, 'min-w-0 px-3 font-medium', className)}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  )
}

/** Sort field and direction, for what has no column header (phones, extra fields). */
export function SortSelect<T extends string>({
  value,
  dir,
  options,
  onChange,
  lang,
}: {
  value: T
  dir: 'asc' | 'desc'
  options: { value: T; label: string }[]
  onChange: (value: T, dir: 'asc' | 'desc') => void
  lang: Lang
}) {
  const t = UI_TEXT[lang]
  const Icon = dir === 'asc' ? ArrowUp : ArrowDown
  return (
    <div className="flex min-w-0 flex-1 gap-1.5 sm:flex-none">
      <SelectField
        label={t.sortBy}
        value={value}
        options={options}
        onChange={(next) => onChange(next, dir)}
        className="flex-1 sm:flex-none"
      />
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label={dir === 'asc' ? t.ascending : t.descending}
        title={dir === 'asc' ? t.ascending : t.descending}
        onClick={() => onChange(value, dir === 'asc' ? 'desc' : 'asc')}
        className="size-11 shrink-0 sm:size-10"
      >
        <Icon />
      </Button>
    </div>
  )
}

export function SortHeader({
  children,
  active,
  dir,
  onSort,
  align = 'left',
}: {
  children: ReactNode
  active: boolean
  dir: 'asc' | 'desc'
  onSort: () => void
  align?: 'left' | 'right'
}) {
  const Icon = dir === 'asc' ? ArrowUp : ArrowDown
  return (
    <th
      scope="col"
      aria-sort={active ? (dir === 'asc' ? 'ascending' : 'descending') : 'none'}
      className={cn('px-3 py-1 font-medium', align === 'right' ? 'text-right' : 'text-left')}
    >
      <button
        type="button"
        onClick={onSort}
        className={cn(
          'group inline-flex h-9 items-center gap-1 whitespace-nowrap rounded-md text-[13px] transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring',
          active ? 'font-semibold text-foreground' : 'text-muted-foreground',
        )}
      >
        {children}
        <Icon
          aria-hidden="true"
          className={cn('size-3.5', active ? 'opacity-100' : 'opacity-0 group-hover:opacity-50')}
        />
      </button>
    </th>
  )
}

function pageList(page: number, totalPages: number) {
  const wanted = [1, page - 1, page, page + 1, totalPages]
  return [...new Set(wanted)].filter((n) => n >= 1 && n <= totalPages).sort((a, b) => a - b)
}

export function Pagination({
  pagination,
  onPage,
  onPageSize,
  lang,
}: {
  pagination: { page: number; pageSize: number; total: number; totalPages: number }
  onPage: (page: number) => void
  onPageSize: (size: number) => void
  lang: Lang
}) {
  const t = UI_TEXT[lang]
  const { page, pageSize, total, totalPages } = pagination
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1
  const pages = pageList(page, totalPages)

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <span className="tabular-nums">
          {formatNumber(from, lang)}–{formatNumber(Math.min(page * pageSize, total), lang)} {t.of}{' '}
          {formatNumber(total, lang)}
        </span>
        <SelectField
          label={t.perPage}
          value={String(pageSize)}
          options={['10', '20', '50', '100'].map((n) => ({ value: n, label: `${n} ${t.perPage}` }))}
          onChange={(size) => onPageSize(Number(size))}
        />
      </div>
      {totalPages > 1 && (
        <nav aria-label={t.pages} className="flex items-center gap-1">
          <PageButton label={t.previous} disabled={page <= 1} onClick={() => onPage(page - 1)}>
            <ChevronLeft className="size-4" />
          </PageButton>
          {pages.map((n, index) => (
            <span key={n} className="flex items-center gap-1">
              {index > 0 && n - (pages[index - 1] ?? 0) > 1 && (
                <span aria-hidden="true" className="px-1 text-muted-foreground">…</span>
              )}
              <PageButton label={`${t.page} ${n}`} current={n === page} onClick={() => onPage(n)}>
                {n}
              </PageButton>
            </span>
          ))}
          <PageButton label={t.next} disabled={page >= totalPages} onClick={() => onPage(page + 1)}>
            <ChevronRight className="size-4" />
          </PageButton>
        </nav>
      )}
    </div>
  )
}

function PageButton({
  label,
  current,
  disabled,
  onClick,
  children,
}: { label: string; current?: boolean; disabled?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-current={current ? 'page' : undefined}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'inline-flex h-11 min-w-10 items-center justify-center rounded-lg px-2 text-sm font-semibold tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-35 sm:h-10',
        current ? 'bg-foreground text-background' : 'hover:bg-secondary',
      )}
    >
      {children}
    </button>
  )
}

/** CSV export, or the way to the plan that includes it. */
export function ExportButton({
  allowed,
  busy,
  disabled,
  onClick,
  lang,
}: { allowed: boolean; busy: boolean; disabled: boolean; onClick: () => void; lang: Lang }) {
  const t = UI_TEXT[lang]
  if (!allowed) {
    return (
      <Button asChild variant="outline" className="max-sm:h-11">
        <Link href="/dashboard/upgrade">
          <Lock />
          {t.exportPro}
        </Link>
      </Button>
    )
  }
  return (
    <Button type="button" variant="outline" className="max-sm:h-11" disabled={busy || disabled} onClick={onClick}>
      <Download />
      {busy ? t.exporting : t.exportCsv}
    </Button>
  )
}

export function LoadError({ onRetry, lang }: { onRetry: () => void; lang: Lang }) {
  const t = UI_TEXT[lang]
  return (
    <div role="alert">
      <EmptyState
        title={t.loadFailed}
        action={
          <Button type="button" variant="ink" onClick={onRetry}>
            {t.retry}
          </Button>
        }
      >
        {t.loadFailedBody}
      </EmptyState>
    </div>
  )
}
