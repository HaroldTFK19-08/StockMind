// Definiciones de tipos para editores. El proyecto sigue siendo JavaScript;
// estos archivos solo documentan la forma de los datos del módulo push.

export interface PushDevice {
    id: number
    token_preview: string
    created_at: string
    updated_at: string
}

export interface PushSendPayload {
    token?: string
    user_id?: number | string
    tokens?: string[]
    titulo: string
    cuerpo: string
    url?: string
    data?: Record<string, unknown>
}

export interface PushResultadoDetalle {
    token_preview: string
    name?: string
    error?: string
}

export interface PushResult {
    message: string
    data: {
        name?: string
        enviados?: number
        fallidos?: number
        resultados?: PushResultadoDetalle[]
    }
}
