import { InboxView } from '@/components/customer-service/InboxView';

export default function CustomerServicePage() {
  return (
    <div className="p-5 lg:p-6 max-w-2xl mx-auto">
      <div className="mb-6">
        <h2 className="text-sm font-semibold text-gray-900">Inbox</h2>
        <p className="text-xs text-gray-500 mt-0.5">
          Click &quot;Analyze messages&quot; to classify all 15 demo messages by confidence tier using Claude.
          High-confidence replies are sent automatically. Medium tier needs your approval. Low tier is flagged for you.
        </p>
      </div>
      <InboxView />
    </div>
  );
}
