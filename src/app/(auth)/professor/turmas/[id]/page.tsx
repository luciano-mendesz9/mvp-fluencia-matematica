import { TeacherClassDetail } from "@/components/teacher-class-detail";

export default async function TeacherClassPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <TeacherClassDetail id={id}/>;
}
