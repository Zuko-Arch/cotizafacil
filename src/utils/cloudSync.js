import { isSupabaseConfigured, supabase } from './supabaseClient'

/**
 * Descarga todos los datos del usuario autenticado desde Supabase Postgres.
 */
export async function pullUserCloudData(userId) {
  if (!isSupabaseConfigured || !supabase || !userId) return null

  const [profileRes, quotesRes, servicesRes, clientsRes] = await Promise.all([
    supabase
      .from('user_profiles')
      .select('profile, folio_counter, updated_at')
      .eq('user_id', userId)
      .maybeSingle(),
    supabase
      .from('user_quotes')
      .select('id, data, updated_at')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false }),
    supabase
      .from('user_services')
      .select('id, data, updated_at')
      .eq('user_id', userId),
    supabase
      .from('user_clients')
      .select('id, data, updated_at')
      .eq('user_id', userId),
  ])

  if (profileRes.error) throw profileRes.error
  if (quotesRes.error) throw quotesRes.error
  if (servicesRes.error) throw servicesRes.error
  if (clientsRes.error) throw clientsRes.error

  return {
    profile: profileRes.data?.profile || null,
    folioCounter: profileRes.data?.folio_counter || null,
    history: (quotesRes.data || []).map((row) => row.data).filter(Boolean),
    services: (servicesRes.data || []).map((row) => row.data).filter(Boolean),
    clients: (clientsRes.data || []).map((row) => row.data).filter(Boolean),
  }
}

export async function pushProfileToCloud(userId, profile, folioCounter = 1) {
  if (!isSupabaseConfigured || !supabase || !userId) return
  const { error } = await supabase.from('user_profiles').upsert(
    {
      user_id: userId,
      profile,
      folio_counter: folioCounter,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id' }
  )
  if (error) throw error
}

export async function pushQuoteToCloud(userId, quote) {
  if (!isSupabaseConfigured || !supabase || !userId || !quote?.id) return
  const { error } = await supabase.from('user_quotes').upsert(
    {
      user_id: userId,
      id: quote.id,
      folio: quote.folio || 'COT-001',
      document_type: quote.documentType || 'COTIZACIÓN',
      status: quote.status || 'borrador',
      client_name: quote.client?.name || '',
      project_title: quote.projectTitle || '',
      data: quote,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id,id' }
  )
  if (error) throw error
}

export async function deleteQuoteFromCloud(userId, quoteId) {
  if (!isSupabaseConfigured || !supabase || !userId || !quoteId) return
  const { error } = await supabase
    .from('user_quotes')
    .delete()
    .eq('user_id', userId)
    .eq('id', quoteId)
  if (error) throw error
}

export async function pushServicesToCloud(userId, services) {
  if (!isSupabaseConfigured || !supabase || !userId || !Array.isArray(services)) return
  if (services.length === 0) return
  const rows = services
    .filter((s) => s && s.id)
    .map((s) => ({
      user_id: userId,
      id: s.id,
      data: s,
      updated_at: new Date().toISOString(),
    }))
  if (rows.length === 0) return
  const { error } = await supabase
    .from('user_services')
    .upsert(rows, { onConflict: 'user_id,id' })
  if (error) throw error
}

export async function pushClientsToCloud(userId, clients) {
  if (!isSupabaseConfigured || !supabase || !userId || !Array.isArray(clients)) return
  if (clients.length === 0) return
  const rows = clients
    .filter((c) => c && c.id)
    .map((c) => ({
      user_id: userId,
      id: c.id,
      data: c,
      updated_at: new Date().toISOString(),
    }))
  if (rows.length === 0) return
  const { error } = await supabase
    .from('user_clients')
    .upsert(rows, { onConflict: 'user_id,id' })
  if (error) throw error
}

/**
 * Sube una copia completa de los datos locales actuales a la nube (útil al iniciar sesión por primera vez).
 */
export async function pushAllLocalDataToCloud(userId, { profile, folioCounter, history, services, clients }) {
  if (!isSupabaseConfigured || !supabase || !userId) return
  await pushProfileToCloud(userId, profile, folioCounter)
  if (Array.isArray(services) && services.length > 0) {
    await pushServicesToCloud(userId, services)
  }
  if (Array.isArray(clients) && clients.length > 0) {
    await pushClientsToCloud(userId, clients)
  }
  if (Array.isArray(history) && history.length > 0) {
    const rows = history
      .filter((q) => q && q.id)
      .map((q) => ({
        user_id: userId,
        id: q.id,
        folio: q.folio || 'COT-001',
        document_type: q.documentType || 'COTIZACIÓN',
        status: q.status || 'borrador',
        client_name: q.client?.name || '',
        project_title: q.projectTitle || '',
        data: q,
        updated_at: q.updatedAt || new Date().toISOString(),
      }))
    if (rows.length > 0) {
      const { error } = await supabase
        .from('user_quotes')
        .upsert(rows, { onConflict: 'user_id,id' })
      if (error) throw error
    }
  }
}
