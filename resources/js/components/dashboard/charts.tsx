import { router } from '@inertiajs/react';
import {
    ArrowDownRight,
    ArrowRight,
    ArrowUpRight,
    type LucideIcon,
} from 'lucide-react';
import {
    motion,
    useInView,
    useReducedMotion,
    type Variants,
} from 'motion/react';
import { type ReactNode, useId, useRef } from 'react';
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    XAxis,
    YAxis,
} from 'recharts';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    type ChartConfig,
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from '@/components/ui/chart';
import { cn } from '@/lib/utils';

export type TrendPoint = {
    date: string;
    label: string;
    revenue: number;
    orders: number;
};

export type Trend = {
    points: TrendPoint[];
    revenue: number;
    previous_revenue: number;
    orders: number;
    previous_orders: number;

    /** Some orders were in another currency and are converted at today's rate. */
    converted: boolean;
};

export type StatusCount = { status: string; label: string; count: number };

/** Minor units to a short label, e.g. "RWF 1.2M". */
export function formatMoney(
    minor: number,
    currency: string,
    subunits: number,
    compact = false,
): string {
    const major = minor / subunits;

    return `${currency} ${major.toLocaleString('en-US', compact ? { notation: 'compact', maximumFractionDigits: 1 } : { maximumFractionDigits: subunits === 1 ? 0 : 2 })}`;
}

/**
 * Percentage change from the previous period, the same way the server works
 * it out (DashboardController::change); null when there is nothing to compare.
 */
export function percentChange(
    current: number,
    previous: number,
): number | null {
    return previous === 0
        ? null
        : Math.round(((current - previous) / previous) * 1000) / 10;
}

/** "vs previous 30 days" for a range picked with RangePicker. */
export function comparisonLabel(rangeDays: number): string {
    return rangeDays === 365
        ? 'vs previous 12 months'
        : `vs previous ${rangeDays} days`;
}

export function RangePicker({
    value,
    url,
    extra = {},
}: {
    value: number;
    url: string;
    extra?: Record<string, string>;
}) {
    const options = [
        { days: 7, label: '7 days' },
        { days: 30, label: '30 days' },
        { days: 90, label: '90 days' },
        { days: 365, label: '12 months' },
    ];

    return (
        <div
            role="group"
            aria-label="Period"
            className="inline-flex rounded-md border p-0.5"
        >
            {options.map((option) => (
                <button
                    key={option.days}
                    type="button"
                    aria-pressed={value === option.days}
                    onClick={() =>
                        router.get(
                            url,
                            { ...extra, range: option.days },
                            {
                                preserveScroll: true,
                                preserveState: true,
                                replace: true,
                            },
                        )
                    }
                    className={cn(
                        'rounded px-3 py-1 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                        value === option.days &&
                            'bg-primary text-primary-foreground hover:text-primary-foreground',
                    )}
                >
                    {option.label}
                </button>
            ))}
        </div>
    );
}

export type KpiColor =
    | 'blue'
    | 'green'
    | 'amber'
    | 'violet'
    | 'rose'
    | 'teal'
    | 'sky'
    | 'orange'
    | 'slate';

type KpiTheme = {
    /** Tinted glass: border and gradient over the translucent card. */
    card: string;
    /** Solid icon chip. */
    chip: string;
    /** Soft light in the corner. */
    glow: string;
    /** Sparkline stroke. */
    line: string;
};

/** Each card colour, light and dark (whole class names so Tailwind keeps them). */
const kpiThemes: Record<KpiColor, KpiTheme> = {
    blue: {
        card: 'border-blue-500/25 from-blue-500/20 via-blue-500/5 dark:border-blue-400/25 dark:from-blue-500/25',
        chip: 'bg-blue-600 shadow-blue-600/30 dark:bg-blue-500',
        glow: 'bg-blue-500/30',
        line: 'text-blue-600 dark:text-blue-400',
    },
    green: {
        card: 'border-emerald-500/25 from-emerald-500/20 via-emerald-500/5 dark:border-emerald-400/25 dark:from-emerald-500/25',
        chip: 'bg-emerald-600 shadow-emerald-600/30 dark:bg-emerald-500',
        glow: 'bg-emerald-500/30',
        line: 'text-emerald-600 dark:text-emerald-400',
    },
    amber: {
        card: 'border-amber-500/25 from-amber-500/20 via-amber-500/5 dark:border-amber-400/25 dark:from-amber-500/25',
        chip: 'bg-amber-500 shadow-amber-500/30 dark:bg-amber-500',
        glow: 'bg-amber-500/30',
        line: 'text-amber-600 dark:text-amber-400',
    },
    violet: {
        card: 'border-violet-500/25 from-violet-500/20 via-violet-500/5 dark:border-violet-400/25 dark:from-violet-500/25',
        chip: 'bg-violet-600 shadow-violet-600/30 dark:bg-violet-500',
        glow: 'bg-violet-500/30',
        line: 'text-violet-600 dark:text-violet-400',
    },
    rose: {
        card: 'border-rose-500/25 from-rose-500/20 via-rose-500/5 dark:border-rose-400/25 dark:from-rose-500/25',
        chip: 'bg-rose-600 shadow-rose-600/30 dark:bg-rose-500',
        glow: 'bg-rose-500/30',
        line: 'text-rose-600 dark:text-rose-400',
    },
    teal: {
        card: 'border-teal-500/25 from-teal-500/20 via-teal-500/5 dark:border-teal-400/25 dark:from-teal-500/25',
        chip: 'bg-teal-600 shadow-teal-600/30 dark:bg-teal-500',
        glow: 'bg-teal-500/30',
        line: 'text-teal-600 dark:text-teal-400',
    },
    sky: {
        card: 'border-sky-500/25 from-sky-500/20 via-sky-500/5 dark:border-sky-400/25 dark:from-sky-500/25',
        chip: 'bg-sky-600 shadow-sky-600/30 dark:bg-sky-500',
        glow: 'bg-sky-500/30',
        line: 'text-sky-600 dark:text-sky-400',
    },
    orange: {
        card: 'border-orange-500/25 from-orange-500/20 via-orange-500/5 dark:border-orange-400/25 dark:from-orange-500/25',
        chip: 'bg-orange-600 shadow-orange-600/30 dark:bg-orange-500',
        glow: 'bg-orange-500/30',
        line: 'text-orange-600 dark:text-orange-400',
    },
    slate: {
        card: 'border-slate-500/25 from-slate-500/20 via-slate-500/5 dark:border-slate-400/25 dark:from-slate-400/20',
        chip: 'bg-slate-700 shadow-slate-700/30 dark:bg-slate-500',
        glow: 'bg-slate-500/25',
        line: 'text-slate-600 dark:text-slate-400',
    },
};

/** How the card grid brings its cards in: one after another, rising slightly. */
const kpiGridVariants: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.06 } },
};

const kpiCardVariants: Variants = {
    hidden: { opacity: 0, y: 14, scale: 0.98 },
    visible: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
    },
};

/**
 * A grid of KpiCards that animates them in one after another. Cards outside
 * a KpiGrid still show, just without the entrance.
 */
export function KpiGrid({
    className,
    children,
}: {
    className?: string;
    children: ReactNode;
}) {
    return (
        <motion.div
            className={cn('grid gap-4', className)}
            variants={kpiGridVariants}
            initial="hidden"
            animate="visible"
        >
            {children}
        </motion.div>
    );
}

/** A small line of the period's values, drawn in when the card appears. */
function Sparkline({
    values,
    className,
}: {
    values: number[];
    className: string;
}) {
    const gradientId = `spark-${useId().replace(/:/g, '')}`;

    if (values.length < 2) {
        return null;
    }

    const max = Math.max(...values);
    const min = Math.min(...values);
    const span = max - min || 1;
    const points = values.map((value, index) => [
        (index / (values.length - 1)) * 100,
        28 - ((value - min) / span) * 24,
    ]);
    const line = points
        .map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${x},${y}`)
        .join(' ');

    return (
        <svg
            viewBox="0 0 100 32"
            preserveAspectRatio="none"
            className={cn('h-9 w-full', className)}
            aria-hidden="true"
        >
            <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                    <stop
                        offset="0%"
                        stopColor="currentColor"
                        stopOpacity={0.25}
                    />
                    <stop
                        offset="100%"
                        stopColor="currentColor"
                        stopOpacity={0}
                    />
                </linearGradient>
            </defs>
            <motion.path
                d={`${line} L100,32 L0,32 Z`}
                fill={`url(#${gradientId})`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.3 }}
            />
            <motion.path
                d={line}
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.9, ease: 'easeOut', delay: 0.15 }}
            />
        </svg>
    );
}

/**
 * The change from the previous period: an arrow and the percentage in a
 * pill (green up, red down, grey flat), then what it is compared with.
 */
function TrendBadge({
    change,
    label,
    previous,
}: {
    change: number | null;
    label: string;
    previous?: ReactNode;
}) {
    if (change === null) {
        return (
            <p className="text-xs text-muted-foreground">
                No orders in the previous period to compare with
            </p>
        );
    }

    const direction = change > 0 ? 'up' : change < 0 ? 'down' : 'flat';
    const Icon = { up: ArrowUpRight, down: ArrowDownRight, flat: ArrowRight }[
        direction
    ];

    return (
        <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs">
            <span
                className={cn(
                    'inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-semibold tabular-nums',
                    direction === 'up' &&
                        'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
                    direction === 'down' &&
                        'bg-red-500/15 text-red-700 dark:text-red-300',
                    direction === 'flat' && 'bg-muted text-muted-foreground',
                )}
            >
                <Icon className="size-3.5" aria-hidden="true" />
                {change > 0 ? '+' : ''}
                {change.toLocaleString('en-US')}%
                <span className="sr-only">
                    {direction === 'flat'
                        ? ', no change'
                        : direction === 'up'
                          ? ', up'
                          : ', down'}
                </span>
            </span>
            <span className="text-muted-foreground">
                {label}
                {previous !== undefined && <> · was {previous}</>}
            </span>
        </p>
    );
}

/**
 * One number on a tinted glass card: an icon chip, the value, its change
 * from the previous period (arrow, percentage and what it is compared
 * with), and optionally the period's values as a sparkline. Clickable when
 * it opens something (a tab or a page).
 */
export function KpiCard({
    icon: Icon,
    label,
    value,
    change,
    changeLabel = 'vs previous period',
    previous,
    sparkline,
    hint,
    tone = 'default',
    color = 'slate',
    active = false,
    onSelect,
}: {
    icon: LucideIcon;
    label: string;
    value: ReactNode;
    /** Percentage change; null when there was nothing to compare with. */
    change?: number | null;
    changeLabel?: string;
    /** The previous period's value, shown next to the change. */
    previous?: ReactNode;
    /** The period's values, oldest first. */
    sparkline?: number[];
    hint?: ReactNode;
    tone?: 'default' | 'attention';
    color?: KpiColor;
    active?: boolean;
    onSelect?: () => void;
}) {
    const theme = kpiThemes[color];
    const attention = tone === 'attention';

    const body = (
        <>
            <span
                aria-hidden="true"
                className={cn(
                    'pointer-events-none absolute -top-12 -right-12 size-36 rounded-full blur-3xl transition-opacity duration-300 group-hover:opacity-100',
                    theme.glow,
                    'opacity-70',
                )}
            />
            <div className="relative flex items-start justify-between gap-3">
                <span className="text-sm font-medium text-muted-foreground">
                    {label}
                </span>
                <span
                    className={cn(
                        'flex size-9 shrink-0 items-center justify-center rounded-lg text-white shadow-md',
                        attention
                            ? 'bg-amber-500 shadow-amber-500/30'
                            : theme.chip,
                    )}
                >
                    <Icon className="size-[18px]" aria-hidden="true" />
                </span>
            </div>

            <div className="relative mt-1 text-2xl font-semibold tracking-tight tabular-nums">
                {value}
            </div>

            {sparkline && (
                <Sparkline
                    values={sparkline}
                    className={cn('relative mt-1', theme.line)}
                />
            )}

            <div className="relative mt-2 space-y-1">
                {change !== undefined && (
                    <TrendBadge
                        change={change}
                        label={changeLabel}
                        previous={previous}
                    />
                )}
                {hint && (
                    <p className="text-xs text-muted-foreground">{hint}</p>
                )}
            </div>
        </>
    );

    const surface = cn(
        'group relative h-full overflow-hidden rounded-xl border bg-card/60 bg-linear-to-br to-transparent p-4 text-left shadow-sm backdrop-blur-md transition-shadow hover:shadow-md',
        theme.card,
        attention && 'ring-1 ring-amber-500/60',
    );

    if (onSelect) {
        return (
            <motion.button
                type="button"
                variants={kpiCardVariants}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.98 }}
                onClick={onSelect}
                aria-pressed={active}
                className={cn(
                    surface,
                    'w-full focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                    active && 'ring-2 ring-primary',
                )}
            >
                {body}
            </motion.button>
        );
    }

    return (
        <motion.div
            variants={kpiCardVariants}
            whileHover={{ y: -3 }}
            className={surface}
        >
            {body}
        </motion.div>
    );
}

/**
 * A chart card that rises in as it scrolls into view and only then mounts
 * the chart, so the chart's own draw-in animation is seen.
 */
function ChartCard({
    title,
    description,
    height,
    children,
}: {
    title: ReactNode;
    description: ReactNode;
    height: number;
    children: (animate: boolean) => ReactNode;
}) {
    const ref = useRef<HTMLDivElement>(null);
    const inView = useInView(ref, { once: true, amount: 0.2 });
    const reduceMotion = useReducedMotion() ?? false;

    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, y: 18 }}
            animate={inView ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
            <Card className="h-full">
                <CardHeader>
                    <CardTitle>{title}</CardTitle>
                    <CardDescription>{description}</CardDescription>
                </CardHeader>
                <CardContent>
                    <div style={{ minHeight: height }}>
                        {inView && children(!reduceMotion)}
                    </div>
                </CardContent>
            </Card>
        </motion.div>
    );
}

const revenueConfig = {
    revenue: { label: 'Revenue', color: 'var(--chart-1)' },
} satisfies ChartConfig;

/** Violet rather than slot 2: these bars carry no labels, so they need 3:1 contrast. */
const ordersConfig = {
    orders: { label: 'Orders', color: 'var(--chart-7)' },
} satisfies ChartConfig;

/**
 * Order statuses grouped by stage. The axis names each status; the colour
 * shows its stage, explained by the legend under the chart.
 */
const statusStages: { label: string; color: string; statuses: string[] }[] = [
    {
        label: 'Waiting',
        color: 'var(--chart-4)',
        statuses: ['pending_payment'],
    },
    {
        label: 'Confirmed',
        color: 'var(--chart-1)',
        statuses: ['paid', 'accepted'],
    },
    {
        label: 'In progress',
        color: 'var(--chart-7)',
        statuses: ['preparing', 'in_production', 'ready_for_pickup'],
    },
    {
        label: 'On the way',
        color: 'var(--chart-3)',
        statuses: ['out_for_delivery', 'shipped'],
    },
    {
        label: 'Done',
        color: 'var(--chart-6)',
        statuses: ['delivered', 'completed'],
    },
    { label: 'Refunded', color: 'var(--chart-8)', statuses: ['refunded'] },
    {
        label: 'Cancelled',
        color: 'var(--chart-muted)',
        statuses: ['cancelled'],
    },
];

/** Each order status's colour, the same on every dashboard. */
export const orderStatusColors: Record<string, string> = Object.fromEntries(
    statusStages.flatMap((stage) =>
        stage.statuses.map((status) => [status, stage.color]),
    ),
);

const statusConfig = {
    count: { label: 'Orders', color: 'var(--chart-muted)' },
} satisfies ChartConfig;

const axisTick = { fill: 'var(--muted-foreground)', fontSize: 12 };

/** Revenue over the period: one series, so no legend; hover for each day's value. */
export function RevenueChart({
    trend,
    currency,
    subunits,
    title = 'Revenue',
}: {
    trend: Trend;
    currency: string;
    subunits: number;
    title?: string;
}) {
    const gradientId = `revenue-${useId().replace(/:/g, '')}`;

    return (
        <ChartCard
            title={title}
            height={256}
            description={
                <>
                    {formatMoney(trend.revenue, currency, subunits)} in this
                    period
                    {trend.converted
                        ? ', other currencies converted at today’s rate (approx.)'
                        : ''}
                </>
            }
        >
            {(animate) => (
                <ChartContainer
                    config={revenueConfig}
                    className="aspect-auto h-64 w-full"
                >
                    <AreaChart
                        data={trend.points}
                        margin={{ left: 4, right: 8, top: 8 }}
                        accessibilityLayer
                    >
                        <defs>
                            <linearGradient
                                id={gradientId}
                                x1="0"
                                y1="0"
                                x2="0"
                                y2="1"
                            >
                                <stop
                                    offset="5%"
                                    stopColor="var(--color-revenue)"
                                    stopOpacity={0.35}
                                />
                                <stop
                                    offset="95%"
                                    stopColor="var(--color-revenue)"
                                    stopOpacity={0.02}
                                />
                            </linearGradient>
                        </defs>
                        <CartesianGrid vertical={false} strokeOpacity={0.35} />
                        <XAxis
                            dataKey="label"
                            tickLine={false}
                            axisLine={false}
                            minTickGap={24}
                            tickMargin={8}
                            tick={axisTick}
                        />
                        <YAxis
                            width={76}
                            tickLine={false}
                            axisLine={false}
                            tick={axisTick}
                            tickFormatter={(value: number) =>
                                formatMoney(value, currency, subunits, true)
                            }
                        />
                        <ChartTooltip
                            cursor={{
                                stroke: 'var(--color-revenue)',
                                strokeOpacity: 0.4,
                                strokeDasharray: '4 4',
                            }}
                            content={
                                <ChartTooltipContent
                                    indicator="line"
                                    formatter={(value) =>
                                        formatMoney(
                                            Number(value),
                                            currency,
                                            subunits,
                                        )
                                    }
                                />
                            }
                        />
                        <Area
                            dataKey="revenue"
                            type="monotone"
                            stroke="var(--color-revenue)"
                            strokeWidth={2}
                            fill={`url(#${gradientId})`}
                            activeDot={{
                                r: 5,
                                stroke: 'var(--card)',
                                strokeWidth: 2,
                            }}
                            isAnimationActive={animate}
                            animationDuration={1100}
                            animationEasing="ease-out"
                        />
                    </AreaChart>
                </ChartContainer>
            )}
        </ChartCard>
    );
}

/** Orders per day or month, on its own scale (never a second axis on the revenue chart). */
export function OrdersChart({ trend }: { trend: Trend }) {
    return (
        <ChartCard
            title="Orders"
            height={256}
            description={`${trend.orders.toLocaleString()} paid orders in this period`}
        >
            {(animate) => (
                <ChartContainer
                    config={ordersConfig}
                    className="aspect-auto h-64 w-full"
                >
                    <BarChart
                        data={trend.points}
                        margin={{ left: 4, right: 8, top: 8 }}
                        barCategoryGap={2}
                        accessibilityLayer
                    >
                        <CartesianGrid vertical={false} strokeOpacity={0.35} />
                        <XAxis
                            dataKey="label"
                            tickLine={false}
                            axisLine={false}
                            minTickGap={24}
                            tickMargin={8}
                            tick={axisTick}
                        />
                        <YAxis
                            width={32}
                            allowDecimals={false}
                            tickLine={false}
                            axisLine={false}
                            tick={axisTick}
                        />
                        <ChartTooltip
                            cursor={{
                                fill: 'var(--color-orders)',
                                fillOpacity: 0.08,
                            }}
                            content={<ChartTooltipContent />}
                        />
                        <Bar
                            dataKey="orders"
                            fill="var(--color-orders)"
                            radius={[4, 4, 0, 0]}
                            maxBarSize={28}
                            isAnimationActive={animate}
                            animationDuration={900}
                            animationEasing="ease-out"
                        />
                    </BarChart>
                </ChartContainer>
            )}
        </ChartCard>
    );
}

/** How many orders are at each stage; the axis names each bar, colour shows its stage. */
export function StatusChart({
    data,
    title = 'Orders by status',
}: {
    data: StatusCount[];
    title?: string;
}) {
    const height = Math.max(160, data.length * 36);
    const stagesShown = statusStages.filter((stage) =>
        data.some((row) => stage.statuses.includes(row.status)),
    );

    return (
        <ChartCard
            title={title}
            description="Placed in this period"
            height={data.length === 0 ? 80 : height + 32}
        >
            {(animate) =>
                data.length === 0 ? (
                    <p className="py-10 text-center text-sm text-muted-foreground">
                        No orders in this period.
                    </p>
                ) : (
                    <>
                        <ChartContainer
                            config={statusConfig}
                            className="aspect-auto w-full"
                            style={{ height }}
                        >
                            <BarChart
                                data={data}
                                layout="vertical"
                                margin={{ left: 8, right: 32 }}
                                barCategoryGap={4}
                                accessibilityLayer
                            >
                                <XAxis
                                    type="number"
                                    hide
                                    allowDecimals={false}
                                />
                                <YAxis
                                    type="category"
                                    dataKey="label"
                                    width={130}
                                    tickLine={false}
                                    axisLine={false}
                                    tick={axisTick}
                                />
                                <ChartTooltip
                                    cursor={{
                                        fill: 'var(--muted)',
                                        fillOpacity: 0.5,
                                    }}
                                    content={
                                        <ChartTooltipContent
                                            hideLabel={false}
                                        />
                                    }
                                />
                                <Bar
                                    dataKey="count"
                                    radius={[0, 4, 4, 0]}
                                    maxBarSize={20}
                                    isAnimationActive={animate}
                                    animationDuration={900}
                                    animationEasing="ease-out"
                                    label={{
                                        position: 'right',
                                        className:
                                            'fill-muted-foreground text-xs tabular-nums',
                                    }}
                                >
                                    {data.map((row) => (
                                        <Cell
                                            key={row.status}
                                            fill={
                                                orderStatusColors[row.status] ??
                                                'var(--chart-muted)'
                                            }
                                        />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ChartContainer>
                        <ul
                            aria-label="Stages"
                            className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground"
                        >
                            {stagesShown.map((stage) => (
                                <li
                                    key={stage.label}
                                    className="inline-flex items-center gap-1.5"
                                >
                                    <span
                                        aria-hidden="true"
                                        className="size-2.5 rounded-sm"
                                        style={{ backgroundColor: stage.color }}
                                    />
                                    {stage.label}
                                </li>
                            ))}
                        </ul>
                    </>
                )
            }
        </ChartCard>
    );
}
