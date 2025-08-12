import React from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'

const NewMeeting = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>📅 New Meeting</CardTitle>
        <CardDescription>Schedule a new meeting or event</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground mb-4">
          Create and schedule new meetings with team members.
        </p>
        <Button disabled>
          Schedule Meeting
        </Button>
      </CardContent>
    </Card>
  )
}

export default NewMeeting
