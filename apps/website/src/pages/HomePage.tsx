import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Check, Copy, FileText, Gauge, Home, Layers, Settings, Sparkles, Users } from "lucide-react";
import {
  ActivityRings,
  AnimatedNumber,
  AppShell,
  AreaChart,
  Badge,
  BarChart,
  Button,
  Card,
  DataTable,
  IconButton,
  Metric,
  MetricGroup,
  NavItem,
  NavSection,
  PageHeader,
  Panel,
  PieChart,
  RadarChart,
  Reveal,
  SegmentedControl,
  Sidebar,
  TopBar,
  WorkspaceSwitcher,
  type DataTableColumn,
} from "@spatika/react";
import { AiFirstSection } from "@/components/AiFirstSection";
import { ContributeSection } from "@/components/ContributeSection";
import { ExtensionsSection } from "@/components/ExtensionsSection";
import { FAQS } from "@/data/seo";
import { INSTALL, SITE } from "@/data/site";
import { SHOWCASE_SCREENS, ScreenArt } from "@/showcase/screens/ShowcaseIndexPage";

const principles = [
  {
    icon: Layers,
    hue: 1,
    title: "Calm surfaces",
    body: "Solid material, hairline borders and restrained elevation. Glass is an opt-in material for chrome that floats over content.",
  },
  {
    icon: Sparkles,
    hue: 2,
    title: "Hierarchy through type",
    body: "Size, weight and spacing carry structure. Sections are headings, not nested cards; numbers use tabular figures.",
  },
  {
    icon: Gauge,
    hue: 3,
    title: "Professional density",
    body: "Every control reads its size from density tokens. One attribute turns a consumer layout into an admin console.",
  },
  {
    icon: Home,
    hue: 4,
    title: "Quiet personality",
    body: "A facet edge on raised material, a prism rail on active items, a crisp focus ring. Recognisable, never loud.",
  },
];

type Invoice = { id: string; customer: string; status: "paid" | "due" | "overdue" | "draft"; issued: string; amount: number };

const invoices: Invoice[] = [
  { id: "INV-2041", customer: "Lumen Labs", status: "paid", issued: "Sep 02", amount: 12_480 },
  { id: "INV-2042", customer: "Parallel Freight", status: "due", issued: "Sep 04", amount: 3_920.5 },
  { id: "INV-2043", customer: "Orchard Health", status: "overdue", issued: "Aug 21", amount: 8_150 },
  { id: "INV-2044", customer: "Kite & Key", status: "paid", issued: "Aug 30", amount: 1_240 },
  { id: "INV-2045", customer: "Northwind Analytics", status: "draft", issued: "Sep 09", amount: 22_000 },
  { id: "INV-2046", customer: "Juniper Retail", status: "due", issued: "Sep 10", amount: 640.75 },
];

const statusBadge: Record<Invoice["status"], { label: string; variant: "success" | "info" | "danger" | "neutral" }> = {
  paid: { label: "Paid", variant: "success" },
  due: { label: "Due", variant: "info" },
  overdue: { label: "Overdue", variant: "danger" },
  draft: { label: "Draft", variant: "neutral" },
};

const usd = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);

const invoiceColumns: DataTableColumn<Invoice>[] = [
  { id: "id", header: "Invoice", accessor: (r) => r.id, sortable: true, mobile: "subtitle", cell: (r) => <span className="spk-numeric">{r.id}</span> },
  { id: "customer", header: "Customer", accessor: (r) => r.customer, sortable: true, mobile: "title" },
  {
    id: "status",
    header: "Status",
    accessor: (r) => r.status,
    sortable: true,
    mobile: "subtitle",
    cell: (r) => (
      <Badge variant={statusBadge[r.status].variant} dot>
        {statusBadge[r.status].label}
      </Badge>
    ),
  },
  { id: "issued", header: "Issued", accessor: (r) => r.issued, hideBelow: "lg" },
  { id: "amount", header: "Amount", accessor: (r) => r.amount, sortable: true, numeric: true, cell: (r) => usd(r.amount) },
];

/** The same invoice list rendered in two themes, so the comparison is a task, not a control catalog. */
function PreviewPane({ theme, label }: { theme: "mukta" | "neelam"; label: string }) {
  const preview = invoices.slice(0, 4);
  return (
    <div className={`home-preview-pane ${theme}`} data-spk-theme={theme}>
      <div className="home-preview-label">
        <span>{label}</span>
        <code>{theme}</code>
      </div>
      <div className="home-preview-head">
        <div>
          <div className="home-preview-title">Invoices</div>
          <div className="screen-muted">3 need attention</div>
        </div>
        <Button size="sm">Create invoice</Button>
      </div>
      <ul className="home-preview-list">
        {preview.map((invoice) => (
          <li key={invoice.id}>
            <span>
              <span className="home-preview-customer">{invoice.customer}</span>
              <span className="screen-muted spk-numeric">{invoice.id}</span>
            </span>
            <Badge variant={statusBadge[invoice.status].variant} dot>
              {statusBadge[invoice.status].label}
            </Badge>
            <span className="spk-numeric home-preview-amount">{usd(invoice.amount)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"];

/** Live widgets: the hero shows the library working, not a picture of it. */
function HeroBento() {
  return (
    <div className="bento" data-spk-stagger>
      <article className="bento-card bento-revenue">
        <header>
          <span className="bento-label">Revenue</span>
          <Badge variant="success" dot>+12.4%</Badge>
        </header>
        <AnimatedNumber value={184320} format="currency" precision={0} className="bento-figure" />
        <AreaChart
          height={132}
          hideLegend
          showMark={false}
          xAxis={[{ data: MONTHS }]}
          yAxis={[{ min: 0, valueFormatter: (v) => `${v}k` }]}
          series={[{ label: "Revenue", data: [92, 108, 101, 126, 139, 151, 184] }]}
        />
      </article>
      <article className="bento-card bento-rings">
        <span className="bento-label">Goals</span>
        <ActivityRings
          size={148}
          thickness={12}
          rings={[
            { label: "Revenue", value: 84, max: 100 },
            { label: "Signups", value: 62, max: 100 },
            { label: "Retention", value: 93, max: 100 },
          ]}
        >
          <AnimatedNumber value={0.797} format="percent" precision={0} />
        </ActivityRings>
      </article>
      <article className="bento-card bento-bars">
        <span className="bento-label">Pipeline</span>
        <BarChart
          height={150}
          hideLegend
          xAxis={[{ data: ["Q1", "Q2", "Q3", "Q4"] }]}
          series={[
            { label: "New", data: [32, 41, 38, 52] },
            { label: "Won", data: [18, 24, 27, 35] },
          ]}
        />
      </article>
      <article className="bento-card bento-pie">
        <span className="bento-label">Traffic</span>
        <PieChart
          height={150}
          hideLegend
          series={[
            {
              innerRadius: 38,
              paddingAngle: 2,
              data: [
                { id: "web", value: 42, label: "Web" },
                { id: "ios", value: 28, label: "iOS" },
                { id: "and", value: 18, label: "Android" },
                { id: "api", value: 12, label: "API" },
              ],
            },
          ]}
        />
      </article>
    </div>
  );
}

function InstallLine() {
  const [copied, setCopied] = useState(false);
  return (
    <div className="home-install">
      <span>{INSTALL.both}</span>
      <IconButton
        size="xs"
        aria-label={copied ? "Copied" : "Copy install command"}
        onClick={() => {
          void navigator.clipboard?.writeText(INSTALL.both).then(() => {
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1600);
          });
        }}
      >
        {copied ? <Check /> : <Copy />}
      </IconButton>
    </div>
  );
}

function ShellPreview() {
  const [nav, setNav] = useState("customers");
  return (
    <div className="home-shell-frame">
      <AppShell
        sidebar={
          <Sidebar
            header={
              <WorkspaceSwitcher
                value="sweyam"
                onValueChange={() => undefined}
                workspaces={[
                  { id: "sweyam", name: "Sweyam Cloud", description: "Scale plan" },
                  { id: "globex", name: "Globex", description: "Growth plan" },
                ]}
              />
            }
            footer={<NavItem icon={<Settings />} label="Settings" />}
          >
            <NavSection>
              <NavItem icon={<Home />} label="Overview" active={nav === "overview"} onClick={() => setNav("overview")} />
              <NavItem icon={<Users />} label="Customers" meta="1,284" active={nav === "customers"} onClick={() => setNav("customers")} />
              <NavItem icon={<FileText />} label="Invoices" meta="3" active={nav === "invoices"} onClick={() => setNav("invoices")} />
            </NavSection>
            <NavSection title="Projects">
              <NavItem icon={<span className="screen-dot" style={{ background: "var(--spk-viz-1)" }} />} label="Q4 launch" />
              <NavItem icon={<span className="screen-dot" style={{ background: "var(--spk-viz-2)" }} />} label="Billing v2" />
            </NavSection>
          </Sidebar>
        }
        topbar={
          <TopBar
            title="Customers"
            hideSidebarToggle
            actions={
              <Button size="sm" variant="secondary">
                Export
              </Button>
            }
          />
        }
      >
        <div className="home-shell-body">
          <PageHeader title="Customers" description="1,284 active accounts across 4 regions." />
          <Card padding="none">
            <MetricGroup columns={3}>
              <Metric label="MRR" value={184_320} format="currency" precision={0} delta={0.064} />
              <Metric label="Active" value={1_284} delta={0.031} />
              <Metric label="Churn" value={0.018} format="percent" delta={-0.004} deltaIntent="inverse" />
            </MetricGroup>
          </Card>
        </div>
      </AppShell>
    </div>
  );
}

export function HomePage() {
  const [density, setDensity] = useState<"compact" | "comfortable">("compact");

  return (
    <div className="home">
      <section className="home-hero">
        <div className="home-aurora" aria-hidden />
        <div className="home-wrap">
          <div className="home-eyebrow">
            <span className="home-version">3.0</span>
            <span>
              Open source · MIT ·{" "}
              <a href={SITE.sweyamUrl} target="_blank" rel="noreferrer">
                {SITE.sweyam}
              </a>
            </span>
          </div>
          <h1 className="home-title">
            Spatika UI
            <span className="spk-gradient-text">built to move.</span>
          </h1>
          <p className="home-tagline">{SITE.tagline}</p>
          <p className="home-lead">
            Spatika (Sanskrit स्फटिक, crystal — often spelled <strong>Spadik</strong>) is {SITE.sweyam}&apos;s
            AI-first, open-source React toolkit for SaaS, finance, productivity and admin software.
            Tokens, density, tables, charts, a calendar and an editor share one visual language, and
            the docs are written so a coding agent can use the real APIs.
          </p>
          <div className="home-actions">
            <Button asChild size="lg" trailingIcon={<ArrowRight />}>
              <Link to="/guides#installation">Get started</Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link to="/components">Browse components</Link>
            </Button>
            <InstallLine />
          </div>

          <HeroBento />

          <div className="home-preview" aria-label="The same components in light and dark themes">
            <PreviewPane theme="mukta" label="Mukta · light" />
            <PreviewPane theme="neelam" label="Neelam · dark" />
          </div>
        </div>
      </section>

      <section className="home-section" aria-labelledby="principles-heading">
        <div className="home-wrap">
          <div className="home-section-head">
            <div>
              <p className="home-kicker">Design language</p>
              <h2 id="principles-heading" className="home-h2">
                Restrained by default, expressive when it matters.
              </h2>
            </div>
            <p className="home-sub">
              3.0 adds colour and motion to the same calm foundation — a vivid palette, layered shadows,
              one springy easing curve and charts that draw themselves in.
            </p>
          </div>
          <div className="home-principles">
            {principles.map(({ title, body, icon: Icon, hue }, i) => (
              <Reveal key={title} delay={i * 70} as="article" className="home-principle">
                <span className="home-principle-icon" style={{ ["--hue" as string]: `var(--spk-viz-${hue})` }}>
                  <Icon aria-hidden />
                </span>
                <h3>{title}</h3>
                <p>{body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="home-section" aria-labelledby="charts-heading">
        <div className="home-wrap">
          <div className="home-section-head">
            <div>
              <p className="home-kicker">Charts</p>
              <h2 id="charts-heading" className="home-h2">
                Charts that move.
              </h2>
            </div>
            <p className="home-sub">
              Bars rise, lines wipe in, rings sweep and numbers count — all transform and opacity, all
              collapsed under reduced motion. Radar, funnel, heatmap, sankey, gauge and more share the
              same eight-colour palette.
            </p>
          </div>
          <Reveal>
            <div className="home-chart-grid">
              <Panel title="Capabilities" description="Radar">
                <RadarChart
                  height={240}
                  hideLegend
                  radar={{ metrics: ["Speed", "Reliability", "UX", "A11y", "Docs", "Theming"] }}
                  series={[
                    { label: "Spatika", data: [90, 86, 92, 88, 84, 95] },
                    { label: "Baseline", data: [60, 70, 55, 62, 50, 48] },
                  ]}
                />
              </Panel>
              <Panel title="Signups vs views" description="Grouped bars">
                <BarChart
                  height={240}
                  xAxis={[{ data: MONTHS.slice(0, 6) }]}
                  series={[
                    { label: "Views", data: [420, 380, 510, 460, 590, 640] },
                    { label: "Signups", data: [120, 150, 140, 180, 210, 240] },
                  ]}
                />
              </Panel>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="home-section" aria-labelledby="data-heading">
        <div className="home-wrap">
          <div className="home-section-head">
            <div>
              <p className="home-kicker">Data-heavy UI</p>
              <h2 id="data-heading" className="home-h2">
                Data is the interface.
              </h2>
            </div>
            <p className="home-sub">
              Sorting, selection, pinned columns, sticky headers and a phone list layout come with{" "}
              <code>DataTable</code>. Metrics, deltas and charts share one numeric voice.
            </p>
          </div>
          <div className="home-density-bar">
            <SegmentedControl
              aria-label="Density"
              value={density}
              onChange={setDensity}
              options={[
                { value: "compact", label: "Compact" },
                { value: "comfortable", label: "Comfortable" },
              ]}
            />
            <span className="screen-muted">
              <code>data-density="{density}"</code>
            </span>
          </div>
          <div className="home-data" data-density={density}>
            <DataTable
              aria-label="Invoices"
              data={invoices}
              columns={invoiceColumns}
              getRowId={(r) => r.id}
              selectable
              defaultSort={{ id: "amount", direction: "desc" }}
              bulkActions={(rows, clear) => (
                <Button size="xs" variant="secondary" onClick={clear}>
                  Send {rows.length} reminders
                </Button>
              )}
            />
            <Panel title="Collected" description="Last 12 weeks">
              <Metric label="This quarter" value={284_910} format="currency" precision={0} delta={0.082} caption="vs Q2" size="lg" />
              <div style={{ marginTop: "1rem" }}>
                <AreaChart
                  height={150}
                  hideLegend
                  showMark={false}
                  xAxis={[{ data: ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8", "W9", "W10", "W11", "W12"] }]}
                  yAxis={[{ min: 0, valueFormatter: (v) => `$${v}k` }]}
                  series={[{ label: "Collected", data: [18, 21, 19, 24, 22, 26, 25, 23, 27, 29, 28, 32] }]}
                />
              </div>
            </Panel>
          </div>
        </div>
      </section>

      <section className="home-section" aria-labelledby="shell-heading">
        <div className="home-wrap">
          <div className="home-section-head">
            <div>
              <p className="home-kicker">Application shell</p>
              <h2 id="shell-heading" className="home-h2">
                Start on the product, not the frame.
              </h2>
            </div>
            <p className="home-sub">
              <code>AppShell</code>, <code>Sidebar</code>, <code>NavItem</code>, <code>TopBar</code>,
              workspace and user menus. The rail collapses on desktop, becomes a sheet on phones, and
              the inset layout frames your content.
            </p>
          </div>
          <ShellPreview />
        </div>
      </section>

      <section className="home-section" aria-labelledby="screens-heading">
        <div className="home-wrap">
          <div className="home-section-head">
            <div>
              <p className="home-kicker">Showcase</p>
              <h2 id="screens-heading" className="home-h2">
                Three complete applications.
              </h2>
            </div>
            <p className="home-sub">Built only with Spatika components — no custom component styling.</p>
          </div>
          <div className="home-screens">
            {SHOWCASE_SCREENS.map((screen) => (
              <Link key={screen.to} to={screen.to} className="home-screen">
                <ScreenArt kind={screen.art} />
                <h3>
                  {screen.title}
                  <ArrowUpRight aria-hidden />
                </h3>
                <p>{screen.body}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <ExtensionsSection />

      <AiFirstSection />

      <section className="seo-faq" aria-labelledby="faq-heading">
        <div className="seo-faq-header">
          <h2 id="faq-heading">Questions</h2>
          <p>If you searched for Spadik, you found the right library — स्फटिक, often romanized that way.</p>
        </div>
        <div className="seo-faq-list">
          {FAQS.map((faq) => (
            <details key={faq.question} className="seo-faq-item">
              <summary>{faq.question}</summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <ContributeSection />
    </div>
  );
}
