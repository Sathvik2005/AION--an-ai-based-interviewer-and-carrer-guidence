import { FormMockInterview } from "@/components/FormMockInterview"
import { db } from "@/config/firebase-config"
import { Interview } from "@/types"
import { doc, getDoc } from "firebase/firestore"
import { useEffect, useState } from "react"
import { useParams } from "react-router-dom"
import Containers from "@/components/Containers"

export const CreateEditPage = () => {
    const {interviewId} = useParams<{interviewId : string}>()
    const [interview , setInterview] = useState<Interview | null>(null)

    useEffect(() => {
        const fetchInterview = async () => {
            try {
                if (interviewId) {
                    const interviewDoc = await getDoc(doc(db, "interviews", interviewId));
                    if (interviewDoc.exists()) {
                        setInterview({ id : interviewDoc.id, ...interviewDoc.data()} as Interview)
                    }
                }
            } catch (error) {
                console.log(error)
            }
        }
        fetchInterview()
    } ,[interviewId])

  return (
    <Containers className="my-8">
        <div className="flex-col w-full max-w-3xl mx-auto">
            <FormMockInterview initialData={interview}/>
        </div>
    </Containers>
  )
}
