"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { 
  DollarSign, 
  PieChart, 
  Plus, 
  ArrowLeft, 
  Calendar, 
  Layers, 
  Trash2,
  TrendingUp,
  CreditCard,
  Utensils,
  Plane,
  Home,
  Compass,
  Crown,
  Sparkles,
  Users,
  Download,
  Calculator,
  AlertTriangle,
  CheckCircle2,
  Info
} from "lucide-react";
import { ApiClient } from "@/lib/api";
import { BudgetSummary, TripExpense } from "@/lib/types";
import { formatCurrency } from "@/lib/currency";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";

export default function TripBudgetPage() {
  const params = useParams();
  const tripId = params.trip_id as string;

  const [budget, setBudget] = useState<BudgetSummary | null>(null);
  const [expenses, setExpenses] = useState<TripExpense[]>([]);
  const [isAddExpenseModalOpen, setIsAddExpenseModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [travelerCount, setTravelerCount] = useState(2);
  const [isDeletingId, setIsDeletingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Expense form
  const [expCategory, setExpCategory] = useState("transport");
  const [expDesc, setExpDesc] = useState("");
  const [expAmount, setExpAmount] = useState("100");
  const [expDate, setExpDate] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const refreshData = async () => {
    try {
      const [bData, tripData] = await Promise.all([
        ApiClient.getTripBudget(tripId),
        ApiClient.getTrip(tripId),
      ]);
      setBudget(bData);
      setExpenses(tripData.expenses || []);
    } catch (e) {
      console.error("Budget refresh error:", e);
    }
  };

  useEffect(() => {
    const init = async () => {
      try {
        await refreshData();
      } finally {
        setIsLoading(false);
      }
    };
    init();
  }, [tripId]);

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const parsedAmount = parseFloat(expAmount);
    if (isNaN(parsedAmount) || parsedAmount < 0) {
      setFormError("Expense amount must be a valid non-negative number (≥ $0.00).");
      return;
    }

    setIsSubmitting(true);
    try {
      await ApiClient.addExpense({
        trip_id: tripId,
        category: expCategory,
        description: expDesc || `${expCategory} expense`,
        amount: parsedAmount,
        expense_date: expDate || undefined,
      });
      setIsAddExpenseModalOpen(false);
      setExpDesc("");
      setExpAmount("100");
      setExpDate("");
      await refreshData();
    } catch (err: any) {
      setFormError(err.message || "Failed to log expense.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteExpense = async (id: string) => {
    if (!confirm("Are you sure you want to delete this expense?")) return;
    setIsDeletingId(id);
    try {
      await ApiClient.deleteExpense(id);
      await refreshData();
    } catch (e: any) {
      alert(`Could not delete expense: ${e.message}`);
    } finally {
      setIsDeletingId(null);
    }
  };

  const exportCSV = () => {
    const rows = [
      ["Category", "Description", "Date", "Amount (USD)"],
      ...expenses.map((e) => [e.category, e.description || "", e.expense_date || "", String(e.amount)])
    ];
    const csvContent = "data:text/csv;charset=utf-8," + rows.map((r) => r.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `GlobeTrotter_Trip_${tripId}_Expenses.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (isLoading || !budget) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <div className="w-12 h-12 border-4 border-gold-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-base font-bold text-slate-300">Calculating trip budget & expenses...</p>
      </div>
    );
  }

  const splitAmount = travelerCount > 0 ? (budget.total / travelerCount).toFixed(2) : budget.total;

  const categoryItems = [
    { key: "transport", label: "Transport & Transit", amount: budget.transport, icon: Plane, color: "bg-royal-500", textCol: "text-royal-400", percent: budget.category_percentages.transport || 0 },
    { key: "accommodation", label: "Stays & Hotels", amount: budget.accommodation, icon: Home, color: "bg-gold-500", textCol: "text-gold-400", percent: budget.category_percentages.accommodation || 0 },
    { key: "food", label: "Food & Dining", amount: budget.food, icon: Utensils, color: "bg-accent-500", textCol: "text-accent-400", percent: budget.category_percentages.food || 0 },
    { key: "activities", label: "Tours & Sights", amount: budget.activities, icon: Compass, color: "bg-emerald-500", textCol: "text-emerald-400", percent: budget.category_percentages.activities || 0 },
    { key: "shopping", label: "Shopping & Souvenirs", amount: budget.shopping, icon: CreditCard, color: "bg-pink-500", textCol: "text-pink-400", percent: budget.category_percentages.shopping || 0 },
    { key: "other", label: "Other / Misc", amount: budget.other, icon: DollarSign, color: "bg-slate-500", textCol: "text-slate-400", percent: budget.category_percentages.other || 0 },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 animate-fade-in bg-black">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-neutral-800 pb-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 mb-1">
            <Link
              href={`/trips/${tripId}`}
              className="text-sm text-gold-400 hover:text-gold-300 font-bold flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Itinerary
            </Link>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">Trip Budget & Cost Breakdown</h1>
          <p className="text-sm sm:text-base text-slate-300">
            Calculated dynamically from scheduled itinerary items and logged trip expenses.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <Button
            variant="secondary"
            size="md"
            onClick={exportCSV}
            className="text-sm font-bold py-3 px-4 rounded-2xl shadow-md"
          >
            <Download className="w-4 h-4 mr-2" />
            <span>Export CSV</span>
          </Button>
          <Button
            variant="gold"
            size="md"
            onClick={() => {
              setFormError(null);
              setIsAddExpenseModalOpen(true);
            }}
            className="text-sm font-black py-3 px-5 rounded-2xl shadow-xl shadow-gold-500/20"
          >
            <Plus className="w-5 h-5 mr-1.5" />
            <span>Log Custom Expense</span>
          </Button>
        </div>
      </div>

      {/* Over-Budget / Budget Health Alert Banner */}
      {budget.allocated_budget > 0 ? (
        budget.is_over_budget ? (
          <div className="rounded-3xl bg-red-950/50 border border-red-500/50 p-6 flex items-start gap-4 shadow-xl">
            <AlertTriangle className="w-6 h-6 text-red-400 shrink-0 mt-0.5" />
            <div className="space-y-1.5">
              <div className="flex items-center gap-3">
                <span className="text-base font-black text-red-200">Budget Warning: Over Allocated Budget</span>
                <span className="px-3 py-0.5 text-xs font-black rounded-full bg-red-500/20 text-red-300 border border-red-500/40">
                  {budget.budget_usage_percentage}% of budget
                </span>
              </div>
              <p className="text-sm text-red-200/90 leading-relaxed">
                Total expenditure & scheduled items (<strong className="text-white">{formatCurrency(budget.total)}</strong>) exceed your allocated budget limit of <strong className="text-white">{formatCurrency(budget.allocated_budget)}</strong> by <strong className="text-red-400 font-black">{formatCurrency(budget.over_budget_amount)}</strong>.
              </p>
            </div>
          </div>
        ) : (
          <div className="rounded-3xl bg-emerald-950/40 border border-emerald-500/40 p-6 flex items-start gap-4 shadow-xl">
            <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
            <div className="space-y-1.5">
              <div className="flex items-center gap-3">
                <span className="text-base font-bold text-emerald-200">Trip Budget on Track</span>
                <span className="px-3 py-0.5 text-xs font-black rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  {budget.budget_usage_percentage}% used
                </span>
              </div>
              <p className="text-sm text-emerald-200/90">
                You have <strong className="text-white font-bold">{formatCurrency(budget.remaining_budget)}</strong> remaining of your <strong className="text-white">{formatCurrency(budget.allocated_budget)}</strong> allocated budget.
              </p>
            </div>
          </div>
        )
      ) : (
        <div className="rounded-3xl bg-neutral-900 border border-neutral-800 p-5 flex items-center gap-3 text-slate-300 text-sm">
          <Info className="w-5 h-5 text-gold-400 shrink-0" />
          <span>
            No stop budget caps configured yet. Set allocated budgets on your city sections in the <Link href={`/trips/${tripId}/build`} className="text-gold-400 underline font-bold">Itinerary Builder</Link> to enable automatic budget tracking.
          </span>
        </div>
      )}

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card 1: Allocated Budget */}
        <div className="glass-card rounded-3xl p-7 border border-neutral-800 space-y-2 hover:border-gold-500/40 shadow-xl bg-black">
          <span className="text-xs font-black uppercase tracking-wider text-slate-400">Allocated Budget</span>
          <div className="text-3xl sm:text-4xl font-black text-white">
            {formatCurrency(budget.allocated_budget)}
          </div>
          <span className="text-xs text-slate-400 block font-medium">Sum of all city stop budgets</span>
        </div>

        {/* Card 2: Total Spent / Estimated */}
        <div className="glass-card rounded-3xl p-7 border border-neutral-800 space-y-2 hover:border-gold-500/40 shadow-xl bg-black">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-slate-400">Total Spend / Estimated</span>
            {budget.is_over_budget && (
              <Badge variant="warning">Over Budget</Badge>
            )}
          </div>
          <div className={`text-3xl sm:text-4xl font-black ${budget.is_over_budget ? "text-red-400" : "text-gold-400"}`}>
            {formatCurrency(budget.total)}
          </div>
          <span className="text-xs text-slate-400 block font-medium">Itinerary ({formatCurrency(budget.total_itinerary_cost)}) + Expenses ({formatCurrency(budget.total_expenses_cost)})</span>
        </div>

        {/* Card 3: Remaining / Deficit */}
        <div className="glass-card rounded-3xl p-7 border border-neutral-800 space-y-2 hover:border-gold-500/40 shadow-xl bg-black">
          <span className="text-xs font-black uppercase tracking-wider text-slate-400">
            {budget.remaining_budget < 0 ? "Budget Deficit" : "Remaining Budget"}
          </span>
          <div className={`text-3xl sm:text-4xl font-black ${budget.remaining_budget < 0 ? "text-red-400" : "text-emerald-400"}`}>
            {budget.remaining_budget < 0 ? `-${formatCurrency(Math.abs(budget.remaining_budget))}` : formatCurrency(budget.remaining_budget)}
          </div>
          <span className="text-xs text-slate-400 block font-medium">
            {budget.allocated_budget > 0 ? `${(100 - budget.budget_usage_percentage).toFixed(1)}% headroom left` : "No limit set"}
          </span>
        </div>

        {/* Card 4: Daily Average */}
        <div className="glass-card rounded-3xl p-7 border border-neutral-800 space-y-2 hover:border-gold-500/40 shadow-xl bg-black">
          <span className="text-xs font-black uppercase tracking-wider text-slate-400">Average Spend / Day</span>
          <div className="text-3xl sm:text-4xl font-black text-brand-300">
            {formatCurrency(budget.average_per_day)}
          </div>
          <span className="text-xs text-slate-400 block font-medium">Across {budget.days} trip {budget.days === 1 ? "day" : "days"}</span>
        </div>
      </div>

      {/* Group Cost Splitting Calculator */}
      <div className="glass-panel rounded-3xl p-7 border border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-2xl bg-black">
        <div className="flex items-center space-x-4 text-center sm:text-left">
          <div className="w-12 h-12 rounded-2xl bg-gold-500/20 text-gold-400 flex items-center justify-center font-bold shadow-md">
            <Calculator className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-base font-black text-white">Group Cost Splitting Simulator</h4>
            <p className="text-sm text-slate-300">Adjust the number of traveling companions to distribute estimated total expenses (${splitAmount} per person).</p>
          </div>
        </div>

        <div className="flex items-center space-x-4 shrink-0">
          <button
            onClick={() => setTravelerCount((c) => Math.max(1, c - 1))}
            className="w-10 h-10 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-black text-lg transition-colors shadow-md border border-neutral-700"
          >
            -
          </button>
          <span className="text-base font-black text-gold-400">{travelerCount} Travelers</span>
          <button
            onClick={() => setTravelerCount((c) => c + 1)}
            className="w-10 h-10 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-black text-lg transition-colors shadow-md border border-neutral-700"
          >
            +
          </button>
        </div>
      </div>

      {/* Budget Progress Bar (Allocated vs Spent) */}
      {budget.allocated_budget > 0 && (
        <div className="glass-panel rounded-3xl p-7 border border-neutral-800 space-y-3 shadow-xl bg-black">
          <div className="flex items-center justify-between text-sm">
            <span className="font-bold text-slate-200">Overall Budget Utilization</span>
            <span className={`font-black ${budget.is_over_budget ? "text-red-400" : "text-emerald-400"}`}>
              {formatCurrency(budget.total)} / {formatCurrency(budget.allocated_budget)} ({budget.budget_usage_percentage}%)
            </span>
          </div>
          <div className="w-full bg-neutral-950 rounded-full h-4 overflow-hidden border border-neutral-800 p-0.5">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                budget.is_over_budget ? "bg-gradient-to-r from-amber-500 to-red-500" : "bg-gradient-to-r from-emerald-500 via-teal-400 to-gold-400"
              }`}
              style={{ width: `${Math.min(100, Math.max(0, budget.budget_usage_percentage))}%` }}
            />
          </div>
        </div>
      )}

      {/* Category Cost Breakdown Progress Bars */}
      <div className="glass-panel rounded-3xl p-7 sm:p-9 border border-neutral-800 space-y-6 shadow-2xl bg-black">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <PieChart className="w-6 h-6 text-gold-400" />
            <span>Category-Wise Spending Allocation</span>
          </h2>
          <span className="text-sm text-slate-300 font-medium">
            Total Combined: <strong className="text-gold-400 font-black">{formatCurrency(budget.total)}</strong>
          </span>
        </div>

        {budget.total === 0 ? (
          <div className="py-12 text-center border border-dashed border-neutral-800 rounded-3xl space-y-2 bg-neutral-950">
            <DollarSign className="w-10 h-10 text-slate-600 mx-auto" />
            <p className="text-sm font-bold text-slate-300">No expenses or estimated activity costs yet ($0.00)</p>
            <p className="text-xs text-slate-400">Scheduled items and logged expenses will appear here automatically.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {categoryItems.map((cat) => {
              const Icon = cat.icon;
              return (
                <div
                  key={cat.key}
                  className="bg-neutral-900 rounded-2xl p-5 border border-neutral-800 space-y-3.5 hover:border-gold-500/40 transition-colors shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2.5">
                      <div className={`p-2 rounded-xl ${cat.color}/20 text-white`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="text-sm font-bold text-slate-100">{cat.label}</span>
                    </div>
                    <span className="text-base font-black text-white">{formatCurrency(cat.amount)}</span>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full bg-neutral-950 rounded-full h-2.5 overflow-hidden border border-neutral-800">
                    <div
                      className={`h-full ${cat.color} transition-all duration-500`}
                      style={{ width: `${Math.min(100, Math.max(0, cat.percent))}%` }}
                    />
                  </div>
                  <span className="text-xs text-slate-400 font-bold block text-right">
                    {cat.percent.toFixed(1)}% of total spend
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Logged Trip Expenses Table */}
      <div className="glass-panel rounded-3xl p-7 sm:p-9 border border-neutral-800 space-y-5 shadow-2xl bg-black">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-black text-white">Custom Trip Expense Records ({expenses.length})</h3>
            <p className="text-xs sm:text-sm text-slate-300 mt-0.5">Explicit receipts and payments logged for this trip</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setFormError(null);
              setIsAddExpenseModalOpen(true);
            }}
            className="text-xs font-black border-neutral-700 hover:border-gold-400"
          >
            <Plus className="w-4 h-4 mr-1 text-gold-400" />
            <span>Add Expense</span>
          </Button>
        </div>

        {expenses.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-400 border border-dashed border-neutral-800 rounded-3xl bg-neutral-950">
            No custom expenses logged yet. Click "Add Expense" to record hotel receipts, flight tickets, dining, etc.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-neutral-800 text-slate-400 uppercase tracking-wider text-xs font-bold">
                <tr>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Description</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4 text-right">Amount</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800/80">
                {expenses.map((exp) => (
                  <tr key={exp.id} className="hover:bg-neutral-900/60 transition-colors">
                    <td className="py-4 px-4">
                      <span className="capitalize font-bold text-slate-100">{exp.category}</span>
                    </td>
                    <td className="py-4 px-4 text-slate-300">{exp.description || "-"}</td>
                    <td className="py-4 px-4 text-slate-400">{exp.expense_date || "-"}</td>
                    <td className="py-4 px-4 text-right font-black text-gold-400">{formatCurrency(exp.amount)}</td>
                    <td className="py-4 px-4 text-right">
                      <button
                        onClick={() => handleDeleteExpense(exp.id)}
                        disabled={isDeletingId === exp.id}
                        className="text-slate-500 hover:text-red-400 p-2 rounded-xl hover:bg-neutral-800 transition-colors disabled:opacity-50"
                        title="Delete expense"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal: Add Expense */}
      <Modal
        isOpen={isAddExpenseModalOpen}
        onClose={() => setIsAddExpenseModalOpen(false)}
        title="Record Trip Expense"
      >
        <form onSubmit={handleAddExpense} className="space-y-5">
          {formError && (
            <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs sm:text-sm flex items-center gap-2 font-medium">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Expense Category
            </label>
            <select
              value={expCategory}
              onChange={(e) => setExpCategory(e.target.value)}
              className="w-full bg-neutral-900 border border-neutral-700 rounded-2xl px-4 py-3 text-sm text-slate-100 focus:outline-none focus:border-gold-500"
            >
              <option value="transport">Transport (Flights, Train, Taxi)</option>
              <option value="accommodation">Accommodation / Hotel</option>
              <option value="food">Food & Dining</option>
              <option value="activities">Activities & Experiences</option>
              <option value="shopping">Shopping & Souvenirs</option>
              <option value="other">Other</option>
            </select>
          </div>

          <Input
            label="Description / Vendor"
            value={expDesc}
            onChange={(e) => setExpDesc(e.target.value)}
            placeholder="E.g. Hotel reservation in Tokyo"
            required
          />

          <Input
            label="Amount ($)"
            type="number"
            min="0"
            step="0.01"
            value={expAmount}
            onChange={(e) => setExpAmount(e.target.value)}
            placeholder="0.00"
            required
          />

          <Input
            label="Date of Expense"
            type="date"
            value={expDate}
            onChange={(e) => setExpDate(e.target.value)}
          />

          <div className="pt-4 flex justify-end gap-3 border-t border-neutral-800">
            <Button type="button" variant="ghost" onClick={() => setIsAddExpenseModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="gold" isLoading={isSubmitting} className="px-6 font-black">
              Save Expense
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
