import { TeacherActivityDetail } from "@/components/teacher-activity-detail";
export default async function ActivityDetailPage({ params }: { params: Promise<{ id: string }> }) { const { id } = await params; return <TeacherActivityDetail id={id}/>; }
