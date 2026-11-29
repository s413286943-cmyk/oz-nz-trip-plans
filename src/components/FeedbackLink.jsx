import { FEEDBACK_URL } from "@/lib/feedback";

// Opens the form in a new tab without telling it which page the reader came from.
export default function FeedbackLink() {
  return (
    <p className="share-feedback">
      <a href={FEEDBACK_URL} target="_blank" rel="noopener noreferrer">提意见</a>
      <span>会打开金数据问卷，填的内容由问卷网站保存，方案不会发过去。</span>
    </p>
  );
}
