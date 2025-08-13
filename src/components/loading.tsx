import React from 'react'

const Loading = () => {
  return (
    <div className='flex items-center justify-center h-full'>
        <span className='animate-spin rounded-full h-5 w-5 border-b-2 border-gray-900'></span>
    </div>
  )
}

export default Loading