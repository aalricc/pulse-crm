"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";

type SearchResults = {
  customers: {
    id: string;
    fullName: string;
    email: string | null;
    status: { name: string; color: string } | null;
    company: { name: string } | null;
  }[];
  companies: { id: string; name: string; industry: string | null }[];
  opportunities: {
    id: string;
    title: string;
    stage: { name: string; color: string };
    customer: { fullName: string } | null;
  }[];
  interactions: {
    id: string;
    title: string;
    type: { name: string; color: string };
    customer: { id: string; fullName: string };
  }[];
};

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
          Loading search...
        </div>
      }
    >
      <SearchPageInner />
    </Suspense>
  );
}

function SearchPageInner() {
  const searchParams = useSearchParams();
  const q = searchParams.get("q") || "";
  const [results, setResults] = useState<SearchResults | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function load() {
      if (!q.trim()) {
        setResults({
          customers: [],
          companies: [],
          opportunities: [],
          interactions: [],
        });
        return;
      }
      setLoading(true);
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
      setResults(await res.json());
      setLoading(false);
    }
    load();
  }, [q]);

  const total =
    (results?.customers.length || 0) +
    (results?.companies.length || 0) +
    (results?.opportunities.length || 0) +
    (results?.interactions.length || 0);

  return (
    <div>
      <PageHeader
        title="Search"
        description={
          q
            ? `Results for “${q}”`
            : "Use the search bar above to find customers, companies, and more"
        }
      />

      {!q.trim() ? (
        <EmptyState
          icon={Search}
          title="Enter a search query"
          description="Search from the top bar to find records across your CRM."
        />
      ) : loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
          Searching...
        </div>
      ) : total === 0 ? (
        <EmptyState
          icon={Search}
          title="No results"
          description={`Nothing matched “${q}”.`}
        />
      ) : (
        <div className="space-y-6">
          {results && results.customers.length > 0 ? (
            <ResultGroup title="Customers">
              {results.customers.map((c) => (
                <Link
                  key={c.id}
                  href={`/customers/${c.id}`}
                  className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 hover:bg-slate-50"
                >
                  <div>
                    <div className="text-sm font-medium text-slate-900">
                      {c.fullName}
                    </div>
                    <div className="text-xs text-slate-500">
                      {c.email || c.company?.name || "—"}
                    </div>
                  </div>
                  {c.status ? (
                    <Badge
                      style={{
                        backgroundColor: `${c.status.color}22`,
                        color: c.status.color,
                      }}
                    >
                      {c.status.name}
                    </Badge>
                  ) : null}
                </Link>
              ))}
            </ResultGroup>
          ) : null}

          {results && results.companies.length > 0 ? (
            <ResultGroup title="Companies">
              {results.companies.map((c) => (
                <Link
                  key={c.id}
                  href={`/companies/${c.id}`}
                  className="block rounded-lg border border-slate-100 px-3 py-2 hover:bg-slate-50"
                >
                  <div className="text-sm font-medium text-slate-900">
                    {c.name}
                  </div>
                  <div className="text-xs text-slate-500">
                    {c.industry || "—"}
                  </div>
                </Link>
              ))}
            </ResultGroup>
          ) : null}

          {results && results.opportunities.length > 0 ? (
            <ResultGroup title="Opportunities">
              {results.opportunities.map((o) => (
                <Link
                  key={o.id}
                  href="/pipeline"
                  className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 hover:bg-slate-50"
                >
                  <div>
                    <div className="text-sm font-medium text-slate-900">
                      {o.title}
                    </div>
                    <div className="text-xs text-slate-500">
                      {o.customer?.fullName || "No customer"}
                    </div>
                  </div>
                  <Badge
                    style={{
                      backgroundColor: `${o.stage.color}22`,
                      color: o.stage.color,
                    }}
                  >
                    {o.stage.name}
                  </Badge>
                </Link>
              ))}
            </ResultGroup>
          ) : null}

          {results && results.interactions.length > 0 ? (
            <ResultGroup title="Interactions">
              {results.interactions.map((i) => (
                <Link
                  key={i.id}
                  href={`/customers/${i.customer.id}`}
                  className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 hover:bg-slate-50"
                >
                  <div>
                    <div className="text-sm font-medium text-slate-900">
                      {i.title}
                    </div>
                    <div className="text-xs text-slate-500">
                      {i.customer.fullName}
                    </div>
                  </div>
                  <Badge
                    style={{
                      backgroundColor: `${i.type.color}22`,
                      color: i.type.color,
                    }}
                  >
                    {i.type.name}
                  </Badge>
                </Link>
              ))}
            </ResultGroup>
          ) : null}
        </div>
      )}
    </div>
  );
}

function ResultGroup({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">{children}</CardContent>
    </Card>
  );
}
