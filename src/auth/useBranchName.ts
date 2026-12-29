import { useEffect, useState } from 'react'
import { getBranches, type Branch } from './api.ts'

export function useBranchName(branchId: Branch['id']) {
  const [name, setName] = useState(`Branch ${branchId}`)

  useEffect(() => {
    getBranches().then(
      (list) => {
        const match = list.find((b) => String(b.id) === String(branchId))
        if (match) setName(match.name)
      },
      () => {}, // keep the "Branch N" fallback when the server is down
    )
  }, [branchId])

  return name
}
