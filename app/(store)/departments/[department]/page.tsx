import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { DepartmentPage } from '@/components/department/department-page'
import { DEPARTMENTS, DEPARTMENT_META, isDepartment } from '@/lib/constants'

export function generateStaticParams() {
  return DEPARTMENTS.map((department) => ({ department }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ department: string }>
}): Promise<Metadata> {
  const { department } = await params
  if (!isDepartment(department)) return { title: 'Department' }
  const meta = DEPARTMENT_META[department]
  return {
    title: `${meta.label} — ${meta.tagline}`,
    description: meta.blurb,
    openGraph: {
      title: `${meta.label} · Nabs_ng`,
      description: meta.blurb,
      images: [{ url: meta.heroImage, alt: `${meta.label} at Nabs_ng` }],
    },
  }
}

export default async function DepartmentRoute({
  params,
}: {
  params: Promise<{ department: string }>
}) {
  const { department } = await params
  if (!isDepartment(department)) notFound()
  return <DepartmentPage department={department} />
}
