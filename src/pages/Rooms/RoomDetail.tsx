import { useEffect, useState } from 'react'
import { Alert, Descriptions, Spin } from 'antd'
import { useParams } from 'react-router-dom'
import { api } from '../../api'
import { RoomImage } from '../../utils/image'

// GET /room/:id returns the raw rooms row, so fields are snake_case
interface RoomRow {
  room_name: string | null
  description: string
  price: number
  phone_number: string
  images: string
  is_available: boolean
  is_parking_available: boolean
}

const RoomDetail = () => {
  const { roomId } = useParams()
  const [room, setRoom] = useState<RoomRow>()
  const [error, setError] = useState<string>()

  useEffect(() => {
    let current = true
    api(`/room/${roomId}`)
      .then(res => current && setRoom(res.data))
      .catch(e => current && setError(e.message))
    return () => { current = false }
  }, [roomId])

  if (error) return <Alert type="error" message={error} />
  if (!room) return <Spin />

  return (
    <article className="room-card">
      <RoomImage src={room.images} width={1100} alt={room.room_name ?? 'Room'} />
      <Descriptions column={1} title={room.room_name ?? 'Room'} className="body">
        <Descriptions.Item label="Price">Rs. {room.price.toLocaleString()} / month</Descriptions.Item>
        <Descriptions.Item label="Contact">{room.phone_number}</Descriptions.Item>
        <Descriptions.Item label="Available">{room.is_available ? 'Yes' : 'No'}</Descriptions.Item>
        <Descriptions.Item label="Parking">{room.is_parking_available ? 'Yes' : 'No'}</Descriptions.Item>
        <Descriptions.Item label="Description">{room.description}</Descriptions.Item>
      </Descriptions>
    </article>
  )
}

export default RoomDetail
