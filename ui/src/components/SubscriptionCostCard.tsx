import { useTranslation as useUiTranslation } from "@/i18n";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { SUBSCRIPTION_CURRENCIES, centsToUsd, usdToCents, type SubscriptionAccountReport, type SubscriptionCostReport, type SubscriptionUsage } from "@paperclipai/shared";
import { subscriptionsApi } from "../api/subscriptions";
import { formatCents, formatDateTime, formatTokens, providerDisplayName } from "../lib/utils";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Card } from "./ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

export function subscriptionMoney(cents: string, currency: string) {
  return currency === "USD" ? formatCents(Number(cents))
    : new Intl.NumberFormat(undefined, { style: "currency", currency, currencyDisplay: "code" }).format(Number(cents) / 100);
}

export function SubscriptionTokenUsage({ usage }: { usage: SubscriptionUsage }) {
  const { t: uiT } = useUiTranslation();
  return <span className="font-mono text-xs text-muted-foreground">
    {formatTokens(usage.inputTokens + usage.cachedInputTokens)}{" "}{uiT("messages.in_81e7bab357")}{" "}{formatTokens(usage.outputTokens)}{" "}{uiT("messages.out_762069bc07")}{usage.cachedInputTokens > 0 && <span className="block">{formatTokens(usage.cachedInputTokens)}{" "}{uiT("messages.inputCached_215e3a991f")}</span>}
  </span>;
}

function SubscriptionEditor({ account, accounts, companyId, onDone }: {
  account: SubscriptionAccountReport; accounts: SubscriptionAccountReport[]; companyId: string; onDone: () => void;
}) {
  const { t: uiT } = useUiTranslation();
  const [plan, setPlan] = useState(account.price.plan);
  const [amount, setAmount] = useState(account.price.amountCents == null ? "" : centsToUsd(account.price.amountCents).replace(/\.?0+$/, ""));
  const [currency, setCurrency] = useState(account.price.currency);
  const [cadence, setCadence] = useState(account.price.cadence);
  const [status, setStatus] = useState(account.price.status);
  const [targetId, setTargetId] = useState("");
  const save = useMutation({ mutationFn: () => subscriptionsApi.update(companyId, account.id, {
    expectedRevision: account.price.revision, plan, amountCents: amount.trim() ? usdToCents(amount.trim()) : null,
    currency: currency as typeof SUBSCRIPTION_CURRENCIES[number], cadence, status,
  }), onSuccess: onDone });
  const link = useMutation({ mutationFn: () => subscriptionsApi.link(companyId, account.id, targetId, account.price.revision,
    accounts.find(row => row.id === targetId)!.price.revision), onSuccess: onDone });
  const targets = accounts.filter(row => row.id !== account.id && row.provider === account.provider && row.canEdit);
  const busy = save.isPending || link.isPending;
  const selectClass = "h-9 rounded-md border border-input bg-background px-3 text-sm";
  return <div className="space-y-5">
    <form className="space-y-4" onSubmit={event => { event.preventDefault(); save.mutate(); }}>
      <div className="space-y-2"><Label htmlFor="subscription-plan">{uiT("common.plan")}</Label><Input id="subscription-plan" value={plan} onChange={event => setPlan(event.target.value)} required maxLength={100} /></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2"><Label htmlFor="subscription-price">{uiT("messages.pricePerBillingPeriod_7dbebe108a")}</Label><Input id="subscription-price" type="number" min="0" step="any" value={amount} placeholder={uiT("common.unknown")} onChange={event => setAmount(event.target.value)} /></div>
        <div className="space-y-2"><Label htmlFor="subscription-currency">{uiT("messages.currency_3ac1a9ec4f")}</Label><select id="subscription-currency" className={selectClass} value={currency} onChange={event => setCurrency(event.target.value)}>{SUBSCRIPTION_CURRENCIES.map(code => <option key={code}>{code}</option>)}</select></div>
        <div className="space-y-2"><Label htmlFor="subscription-cadence">{uiT("messages.billed_b3a9f29f68")}</Label><select id="subscription-cadence" className={selectClass} value={cadence} onChange={event => setCadence(event.target.value as typeof cadence)}><option value="month">{uiT("common.monthly")}</option><option value="year">{uiT("messages.annually_1ec9d1d50f")}</option></select></div>
        <div className="space-y-2"><Label htmlFor="subscription-status">{uiT("messages.tracking_36b6ca1886")}</Label><select id="subscription-status" className={selectClass} value={status} onChange={event => setStatus(event.target.value as typeof status)}><option value="active">{uiT("common.active")}</option><option value="ended">{uiT("messages.subscriptionEnded_5048e351a3")}</option><option value="excluded">{uiT("messages.excludeFromThisOrganization_eb7eb0156e")}</option></select></div>
      </div>
      <p className="text-xs text-muted-foreground">{uiT("messages.enterTheFullAmount_ef0679af81")}</p>
      {save.error && <p role="alert" className="text-sm text-destructive">{uiT("messages.couldNotSaveThis_fd0a8b5173")}</p>}
      <div className="flex items-center justify-between"><Button type="button" variant="ghost" disabled={busy} onClick={onDone}>{uiT("common.cancel")}</Button><Button type="submit" disabled={busy}>{save.isPending ? uiT("common.saving_23e392") : uiT("messages.savePrice_3ae1d715e7")}</Button></div>
    </form>
    {targets.length > 0 && <div className="space-y-2 border-t border-border pt-4">
      <Label htmlFor="subscription-link">{uiT("messages.sameSubscriptionAsAnother_6d632248cb")}</Label>
      <select id="subscription-link" className={selectClass} value={targetId} onChange={event => setTargetId(event.target.value)}><option value="">{uiT("messages.chooseAnAccount_0e4dbf48c2")}</option>{targets.map(row => <option key={row.id} value={row.id}>{row.name} · {row.price.plan}</option>)}</select>
      <p className="text-xs text-muted-foreground">{uiT("messages.linkingCountsTheseAccounts_e3bd59a075")}</p>
      {link.error && <p role="alert" className="text-sm text-destructive">{uiT("messages.couldNotLinkThese_e6091b8283")}</p>}
      <Button type="button" variant="outline" disabled={!targetId || busy} onClick={() => link.mutate()}>{uiT("messages.linkAccounts_5f1d8bf696")}</Button>
    </div>}
  </div>;
}

export function SubscriptionCostCard({ companyId, report, error, onChanged }: {
  companyId: string; report?: SubscriptionCostReport; error?: unknown; onChanged: () => void;
}) {
  const { t: uiT } = useUiTranslation();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<SubscriptionAccountReport | null>(null);
  const closeEditor = () => { setEditing(null); onChanged(); };
  const known = report?.monthlyTotals.length;
  const estimatedCount = report?.monthlyTotals.reduce((sum, total) => sum + total.estimatedCount, 0) ?? 0;
  return <>
    <Card className="block p-4">
      <div className="text-(length:--text-micro) uppercase tracking-(--tracking-eyebrow) text-muted-foreground">{uiT("messages.subscriptions_a151f2e912")}</div>
      <div className="mt-2 font-mono text-2xl font-semibold tabular-nums">
        {known ? report!.monthlyTotals.map(total => <div key={total.currency}>{subscriptionMoney(total.amountCents, total.currency)}<span className="text-sm font-normal">{uiT("misc.perMonth")}</span></div>) : report && report.activeCount === 0 && report.accounts.length > 0 ? uiT("messages.month_e5e2e135f6") : "—"}
      </div>
      <div className="mt-1 space-y-1 text-xs text-muted-foreground">
        {report ? <>
          {estimatedCount > 0 && <div><Badge variant="outline" className="font-normal text-muted-foreground">{estimatedCount < report.activeCount - report.unknownPriceCount ? uiT("messages.partiallyEstimated_4178459d7e") : uiT("messages.estimated_b774599a9c")}</Badge></div>}
          {report.unknownPriceCount > 0 && !!known && <div>{uiT("messages.knownMonthlySubtotal_2920eb5cab")}</div>}
          <div>{report.accounts.length === 0 ? uiT("messages.noVisibleSubscriptions_d31142aa93") : <>{report.activeCount}{" "}{uiT("messages.active_9687961165")}{" "}{report.activeCount === 1 ? uiT("messages.subscription_a8fa7fd608") : uiT("messages.subscriptions_9cac91c1f5")}{report.unknownPriceCount > 0 && (" " + uiT("messages.unknown_3b51efcc77", { value0: report.unknownPriceCount, value1: report.unknownPriceCount === 1 ? "price" : "prices" }))}</>}</div>
          {report.accounts.length > 0 && <div>{uiT("messages.monthlyFeesForAccounts_44398b734d")}</div>}
          {report.unidentifiedAccountCount > 0 && <div>{report.unidentifiedAccountCount}{" "}{uiT("messages.unconfirmed_c78a686d7c")}{" "}{report.unidentifiedAccountCount === 1 ? uiT("messages.accountIdentity_abdd1e9d0f") : uiT("messages.accountIdentities_dede4eae1c")}</div>}
          <SubscriptionTokenUsage usage={report.subscription} />
        </> : error ? <div>{uiT("messages.subscriptionDataIsUnavailable_0432221536")}</div> : <div>{uiT("messages.loadingSubscriptions_d98d84b2ea")}</div>}
        {report && error ? <div>{uiT("messages.showingLastLoadedSubscription_dc480d4f01")}</div> : null}
      </div>
      <Button variant="link" size="sm" className="h-auto p-0" onClick={() => setOpen(true)} disabled={!report}>{uiT("common.viewDetails")}</Button>
    </Card>
    <Dialog open={open} onOpenChange={value => { setOpen(value); if (!value) setEditing(null); }}>
      <DialogContent className="max-h-(--sz-80vh) overflow-y-auto sm:max-w-3xl">
        <DialogHeader><DialogTitle>{editing ? uiT("messages.subscriptionPrice_c0c1679b46") : uiT("messages.subscriptions_a151f2e912")}</DialogTitle><DialogDescription>{uiT("messages.currentMonthlyCostsFor_c73e113624")}</DialogDescription></DialogHeader>
        {editing ? <SubscriptionEditor key={editing.id} companyId={companyId} account={editing} accounts={report?.accounts ?? []} onDone={closeEditor} /> : <div className="space-y-4">
          {report?.accounts.length === 0 && <p className="text-sm text-muted-foreground">{uiT("messages.noSubscriptionsAreVisible_c0ee05c77f")}</p>}
          {report?.accounts.map(account => <div key={account.id} className="space-y-2 border-b border-border pb-4 last:border-0">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><div className="font-medium">{account.name}</div><div className="text-xs text-muted-foreground">{account.shared ? uiT("messages.shared_e3c4b39d6d") : account.ownerName ?? (account.ownerUserId ? uiT("messages.accountOwner_801ba134b1") : uiT("messages.personalAccounts_66d74d1a1a"))} · {providerDisplayName(account.provider)} · {account.price.plan}</div></div>
              <div className="text-right"><div className="font-mono">{account.price.status !== "active" ? account.price.status === "ended" ? uiT("common.ended") : uiT("messages.excluded_bef1fd9e5c") : account.price.monthlyCents == null ? uiT("messages.priceUnknown_d7ffab4554") : uiT("messages.month_17ae677cbe", { value0: subscriptionMoney(account.price.monthlyCents, account.price.currency) })}</div><div className="text-xs text-muted-foreground">{account.price.source === "catalog" ? uiT("messages.estimatedBeforeTax_f79d3c1d9c") : account.price.source === "user" ? uiT("messages.userSupplied_b4a1044715") : ""}{account.price.cadence === "year" ? (" " + uiT("messages.annualPayment_d8170fedc4")) : ""}</div></div>
            </div>
            <SubscriptionTokenUsage usage={account.usage} />
            {Number(account.usage.costCents) > 0 && <div className="text-xs text-muted-foreground">{formatCents(Number(account.usage.costCents))}{" "}{uiT("messages.recordedUsageChargesIn_095bd2f424")}</div>}
            {account.agents.length > 0 && <div className="text-xs text-muted-foreground">{uiT("common.usedBy")}{" "}{account.agents.map(agent => agent.name).join(", ")}</div>}
            {!account.identityVerified && <p className="text-xs text-muted-foreground">{uiT("messages.accountIdentityIsUnconfirmed_bed366686e")}</p>}
            {account.observedAt && <div className="text-xs text-muted-foreground">{uiT("messages.planChecked_6ec78333d7")}{" "}{formatDateTime(account.observedAt)}{account.refreshStatus === "unavailable" ? (" " + uiT("messages.latestCheckUnavailable_ade31b9c64")) : ""}</div>}
            {account.refreshStatus === "unavailable" && !account.observedAt && <p className="text-xs text-muted-foreground">{uiT("messages.theProviderDidNot_e7ca998bd7")}</p>}
            {account.canEdit && <div><Button variant="outline" size="sm" onClick={() => setEditing(account)}>{uiT("messages.editPrice_75ac63a611")}</Button></div>}
          </div>)}
          {!!report?.unattributedSubscription.eventCount && <p className="text-xs text-muted-foreground">{uiT("messages.someSubscriptionUsageHas_cd467c7cdf")}</p>}
          <p className="text-xs text-muted-foreground">{uiT("messages.monthlyFeesCoverThe_6311f5d220")}</p>
        </div>}
      </DialogContent>
    </Dialog>
  </>;
}
