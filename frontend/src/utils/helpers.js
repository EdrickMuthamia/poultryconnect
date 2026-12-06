export const CHICKEN_TYPES = ['Broiler', 'Kienyeji']

export const BROILER_BREEDS = ['Ross 308', 'Cobb 500', 'Arbor Acres', 'Hubbard', 'Other']
export const KIENYEJI_BREEDS = ['KARI Improved', 'Rainbow Rooster', 'Kenbro', 'Sasso', 'Indigenous', 'Other']

export const KENYA_COUNTIES = [
  'Baringo','Bomet','Bungoma','Busia','Elgeyo-Marakwet','Embu','Garissa',
  'Homa Bay','Isiolo','Kajiado','Kakamega','Kericho','Kiambu','Kilifi',
  'Kirinyaga','Kisii','Kisumu','Kitui','Kwale','Laikipia','Lamu','Machakos',
  'Makueni','Mandera','Marsabit','Meru','Migori','Mombasa','Murang\'a',
  'Nairobi','Nakuru','Nandi','Narok','Nyamira','Nyandarua','Nyeri',
  'Samburu','Siaya','Taita-Taveta','Tana River','Tharaka-Nithi','Trans Nzoia',
  'Turkana','Uasin Gishu','Vihiga','Wajir','West Pokot'
]

export const BATCH_STATUSES = {
  growing: { label: 'Growing', color: 'blue' },
  approaching: { label: 'Approaching Target', color: 'orange' },
  ready: { label: 'Ready for Assessment', color: 'green' },
  completed: { label: 'Completed / Sold', color: 'gray' },
}

export const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES', maximumFractionDigits: 0 }).format(amount || 0)

export const formatDate = (dateStr) => {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' })
}

export const calcAge = (acquisitionDate) => {
  if (!acquisitionDate) return 0
  const diff = Date.now() - new Date(acquisitionDate).getTime()
  return Math.floor(diff / (1000 * 60 * 60 * 24))
}

export const calcAgeWeeks = (acquisitionDate) => {
  const days = calcAge(acquisitionDate)
  return (days / 7).toFixed(1)
}

export const getInitials = (name) => {
  if (!name) return '?'
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
}

export const getGrowthProgress = (currentWeight, targetWeight) => {
  if (!targetWeight || targetWeight === 0) return 0
  return Math.min(100, Math.round((currentWeight / targetWeight) * 100))
}

export const getBatchStatus = (batch) => {
  const progress = getGrowthProgress(batch.current_avg_weight, batch.target_selling_weight)
  const ageDays = calcAge(batch.acquisition_date)
  const maturityDays = (batch.expected_maturity_age_weeks || 8) * 7

  if (batch.status === 'completed') return 'completed'
  if (progress >= 90 && ageDays >= maturityDays * 0.9) return 'ready'
  if (progress >= 70 || ageDays >= maturityDays * 0.75) return 'approaching'
  return 'growing'
}
