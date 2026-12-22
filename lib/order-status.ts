export function orderStatusLabel(status: string): string {
  switch (status) {
    case 'paid':
      return 'Paid'
    case 'pending':
      return 'Awaiting payment'
    case 'cancelled':
      return 'Cancelled'
    default:
      return status
  }
}

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
})

const dateTimeFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})

export function formatOrderDate(value: Date | string): string {
  const date = typeof value === 'string' ? new Date(value) : value
  return Number.isNaN(date.getTime()) ? '' : dateFormatter.format(date)
}

export function formatOrderDateTime(value: Date | string): string {
  const date = typeof value === 'string' ? new Date(value) : value
  return Number.isNaN(date.getTime()) ? '' : dateTimeFormatter.format(date)
}
