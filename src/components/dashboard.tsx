'use client'

import React from 'react'
import { Button } from './ui/button'
import { useRouter } from 'next/navigation'

const Dashboard = () => {

    const router = useRouter()
  return (
    <div className='flex flex-col w-full'>
        <div className='flex items-center justify-between mb-4    '>

        <Button onClick={() => router.push('/meetings/create')}>Create Meeting</Button>

        </div>
    </div>
  )
}

export default Dashboard