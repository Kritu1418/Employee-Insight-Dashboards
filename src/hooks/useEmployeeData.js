import { useState, useEffect } from 'react'

export function useEmployeeData() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch('https://backend.jotish.in/backend_dev/gettabledata.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: 'test', password: '123456' })
        })
        const json = await res.json()
        const raw = json.TABLE_DATA?.data || []
        const mapped = raw.map((row, i) => ({
          id: row[3] || i,
          name: row[0],
          position: row[1],
          city: row[2],
          salary: row[5]?.replace(/[$,]/g, '') || '0',
          joinDate: row[4]
        }))
        setData(mapped)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  return { data, loading, error }
}