import React from 'react'

const Loading = () => {
  return (
    <div className='flex items-center justify-center h-full flex-1'>
        <span className='animate-spin rounded-full h-5 w-5 border-b-2 border-foreground'></span>
    </div>
  )
}

export default Loading