import { StatusSelect } from "@/components/admin/status-select";
import { updateRequestStatusAction } from "@/lib/actions/admin";
import { repository } from "@/lib/db";
import { formatDate, formatPhone, formatPrice, purposeLabel } from "@/lib/format";

export const instant = false;

export default async function Page() {
  const requests = await repository().listRequests();
  return (
    <div>
      <h1 className="font-serif text-4xl font-light">Anúncios recebidos</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">Pedidos de proprietários. Eles não entram na vitrine até alguém da equipe cadastrar o imóvel manualmente.</p>
      <ul className="mt-8 space-y-4">
        {requests.map((request) => (
          <li key={request.id} className="grid gap-4 border border-line bg-white p-4 lg:grid-cols-[1fr_220px]">
            <div className="text-sm leading-6">
              <p className="font-medium">{request.name}</p>
              <p>{formatPhone(request.phone)} · {request.email}</p>
              <p>{request.propertyType} · {purposeLabel(request.purpose)} · {request.neighborhood}, {request.city}</p>
              {request.expectedPrice != null ? <p>Valor pretendido: {formatPrice(request.expectedPrice)}</p> : null}
              <p className="text-muted">{request.description}</p>
              {request.images.length ? (
                <div className="mt-3 flex gap-2 overflow-x-auto">
                  {request.images.map((image) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={image} src={image} alt="Foto enviada pelo proprietário" className="h-20 w-28 object-cover" />
                  ))}
                </div>
              ) : null}
              <p className="text-xs text-muted">{formatDate(request.createdAt)}</p>
            </div>
            <StatusSelect id={request.id} status={request.status} action={updateRequestStatusAction} />
          </li>
        ))}
        {!requests.length ? <li className="border border-dashed border-line p-8 text-sm text-muted">Nenhuma solicitação recebida.</li> : null}
      </ul>
    </div>
  );
}
