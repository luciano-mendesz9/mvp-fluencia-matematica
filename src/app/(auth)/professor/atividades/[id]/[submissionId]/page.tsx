import { TeacherSubmissionDetail } from "@/components/teacher-submission-detail";
export default async function SubmissionPage({ params }: { params: Promise<{ id: string; submissionId: string }> }) { const { id, submissionId } = await params; return <TeacherSubmissionDetail activityId={id} submissionId={submissionId}/>; }
