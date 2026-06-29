export function getErrorMessage(error: any, fallback: string = 'حدث خطأ غير متوقع'): string {
  if (!error) return fallback;
  const response = error.response;
  if (response) {
    if (response.data?.message) return response.data.message;
    if (response.data?.error?.message) return response.data.error.message;
    if (Array.isArray(response.data?.errors) && response.data.errors.length) {
      return response.data.errors.map((e: any) => e.message || e).join('؛ ');
    }
    if (response.status) return `خطأ ${response.status}`;
  }
  return fallback;
}
