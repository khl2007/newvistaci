import { Loader2 } from 'lucide-react';

export default function Loading() {
  // You can add any UI inside Loading, including a Skeleton.
  return (
    <div className="flex justify-center items-center flex-1">
        <Loader2 className="animate-spin text-primary" size={48} />
    </div>
  )
}
