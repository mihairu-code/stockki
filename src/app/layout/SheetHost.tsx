import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { DisplayNameSheet } from '@/features/homes'
import { HouseholdSheet } from '@/features/homes'
import { InstallSheet } from '@/features/install'
import { InviteLinkSheet } from '@/features/homes'
import { JoinHouseholdSheet } from '@/features/homes'
import { LeaveHomeSheet } from '@/features/homes'
import { ProductSheet } from '@/features/stock'
import { PurchaseSheet } from '@/features/shopping'
import { SectionManagerSheet, SectionSheet } from '@/features/stock'
import { FeedbackSheet } from '@/features/feedback'
import { ShoppingItemSheet } from '@/features/shopping'
import { lockPageScroll } from '@/shared/lib/scrollLock'
import { useHouseholdId } from '@/shared/session'
import { closeSheet, ConfirmSheet, useActiveSheet } from '@/shared/ui'

/** Единственное место, где рисуются шторки; экраны только вызывают openSheet. */
export function SheetHost() {
  const sheet = useActiveSheet()
  const { pathname } = useLocation()
  const householdId = useHouseholdId()

  // Переход и смена дома закрывают шторку: форма открыта для прежнего дома, а сохранила бы в новый.
  useEffect(() => closeSheet, [pathname, householdId])

  const isOpen = sheet !== null
  useEffect(() => (isOpen ? lockPageScroll() : undefined), [isOpen])

  switch (sheet?.type) {
    case 'add-product':
      return <ProductSheet sectionId={sheet.sectionId} name={sheet.name} />
    case 'edit-product':
      return <ProductSheet product={sheet.product} />
    case 'add-section':
      return <SectionSheet pick={sheet.pick} />
    case 'manage-section':
      return <SectionManagerSheet section={sheet.section} />
    case 'add-item':
      return <ShoppingItemSheet />
    case 'edit-item':
      return <ShoppingItemSheet item={sheet.item} />
    case 'purchase':
      return <PurchaseSheet item={sheet.item} />
    case 'invite-link':
      return <InviteLinkSheet link={sheet.link} />
    case 'join':
      return <JoinHouseholdSheet />
    case 'my-name':
      return <DisplayNameSheet current={sheet.current} />
    case 'edit-home':
      return <HouseholdSheet />
    case 'new-home':
      return <HouseholdSheet create />
    case 'leave-home':
      return <LeaveHomeSheet home={sheet.home} />
    case 'feedback':
      return <FeedbackSheet />
    case 'install':
      return <InstallSheet />
    case 'confirm':
      return (
        <ConfirmSheet
          title={sheet.title}
          description={sheet.description}
          confirmLabel={sheet.confirmLabel}
          onConfirm={sheet.onConfirm}
          tone={sheet.tone}
        />
      )
    default:
      return null
  }
}
