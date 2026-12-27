import {
  DEMO_CONSUMER_COOKIE,
  demoConsumerCookie,
  getDemoConsumerId,
  pickConsumerMetadata
} from '@/lib/demo-consumer'
import { Apideck } from '@apideck/unify'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  const consumerId = getDemoConsumerId(request.cookies.get(DEMO_CONSUMER_COOKIE)?.value)

  try {
    const apideck = new Apideck({
      apiKey: `${process.env.APIDECK_API_KEY}`,
      appId: `${process.env.APIDECK_APP_ID}`,
      consumerId
    })

    const body = await request.json().catch(() => ({}))
    const result = await apideck.vault.sessions.create({
      // The settings are fixed here. Do not pass the request body through.
      session: {
        settings: { sandboxMode: true },
        consumerMetadata: pickConsumerMetadata(body?.consumerMetadata)
      }
    })

    if (result.createSessionResponse && result.createSessionResponse.data) {
      return NextResponse.json(result.createSessionResponse, {
        headers: { 'Set-Cookie': demoConsumerCookie(consumerId) }
      })
    }

    return NextResponse.json(result)
  } catch (error: any) {
    console.error('[API Vault Sessions] Error:', error)
    const errorMessage = error?.message || 'Failed to create session'
    const errorStatus = error?.statusCode || 500
    return NextResponse.json(
      { message: errorMessage, error: error?.toString() },
      { status: errorStatus }
    )
  }
}
