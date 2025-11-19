export function formatDate(date: string | number | Date) {
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(date));
}

export function classNames(...values: (string | false | null | undefined)[]) {
  return values.filter(Boolean).join(' ');
}
