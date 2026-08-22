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
      console.error(e);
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

  if (isLoading || !budget) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm text-slate-400">Calculating trip budget & expenses...</p>
      </div>
    );
  }

  const categoryItems = [
    { key: "transport", label: "Transport & Transit", amount: budget.transport, icon: Plane, color: "bg-cyan-500", textCol: "text-cyan-400", percent: budget.category_percentages.transport || 0 },
    { key: "accommodation", label: "Stays & Hotels", amount: budget.accommodation, icon: Home, color: "bg-indigo-500", textCol: "text-indigo-400", percent: budget.category_percentages.accommodation || 0 },
    { key: "food", label: "Food & Dining", amount: budget.food, icon: Utensils, color: "bg-amber-500", textCol: "text-amber-400", percent: budget.category_percentages.food || 0 },
    { key: "activities", label: "Tours & Sights", amount: budget.activities, icon: Compass, color: "bg-brand-500", textCol: "text-brand-400", percent: budget.category_percentages.activities || 0 },
    { key: "shopping", label: "Shopping & Souvenirs", amount: budget.shopping, icon: CreditCard, color: "bg-pink-500", textCol: "text-pink-400", percent: budget.category_percentages.shopping || 0 },
    { key: "other", label: "Other / Misc", amount: budget.other, icon: DollarSign, color: "bg-slate-500", textCol: "text-slate-400", percent: budget.category_percentages.other || 0 },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link
              href={`/trips/${tripId}`}
              className="text-xs text-brand-400 hover:text-brand-300 font-semibold flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Itinerary
            </Link>
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">Trip Budget & Cost Breakdown</h1>
          <p className="text-xs text-slate-400 mt-1">
            Calculated dynamically from scheduled itinerary items and logged trip expenses.
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={() => {
            setFormError(null);
            setIsAddExpenseModalOpen(true);
          }}
          className="self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 mr-1" />
          <span>Log Custom Expense</span>
        </Button>
      </div>

      {/* Over-Budget / Budget Health Alert Banner (Edge Case 2.4) */}
      {budget.allocated_budget > 0 ? (
        budget.is_over_budget ? (
          <div className="rounded-2xl bg-red-950/40 border border-red-500/40 p-4 sm:p-5 flex items-start gap-3.5 shadow-lg shadow-red-950/20">
            <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-black text-red-200">Budget Warning: Over Allocated Budget</span>
                <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-red-500/20 text-red-300 border border-red-500/30">
                  {budget.budget_usage_percentage}% of budget
                </span>
              </div>
              <p className="text-xs text-red-300/90 leading-relaxed">
                Total expenditure & scheduled items (<strong className="text-white">{formatCurrency(budget.total)}</strong>) exceed your allocated budget limit of <strong className="text-white">{formatCurrency(budget.allocated_budget)}</strong> by <strong className="text-red-400 font-black">{formatCurrency(budget.over_budget_amount)}</strong>.
              </p>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl bg-emerald-950/30 border border-emerald-500/30 p-4 sm:p-5 flex items-start gap-3.5 shadow-lg shadow-emerald-950/10">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-emerald-200">Trip Budget on Track</span>
                <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  {budget.budget_usage_percentage}% used
                </span>
              </div>
              <p className="text-xs text-emerald-300/80">
                You have <strong className="text-white font-bold">{formatCurrency(budget.remaining_budget)}</strong> remaining of your <strong className="text-white">{formatCurrency(budget.allocated_budget)}</strong> allocated budget.
              </p>
            </div>
          </div>
        )
      ) : (
        <div className="rounded-2xl bg-slate-900/60 border border-slate-800 p-4 flex items-center gap-3 text-slate-400 text-xs">
          <Info className="w-4 h-4 text-brand-400 shrink-0" />
          <span>
            No stop budget caps configured yet. Set allocated budgets on your city sections in the <Link href={`/trips/${tripId}/build`} className="text-brand-400 underline font-semibold">Itinerary Builder</Link> to enable budget tracking.
          </span>
        </div>
      )}

      {/* Overview Stat Cards (Edge Cases 2.2, 2.3, 2.4) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Allocated Budget */}
        <div className="glass-card rounded-2xl p-5 border border-slate-800 space-y-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Allocated Budget</span>
          <div className="text-2xl font-black text-white">
            {formatCurrency(budget.allocated_budget)}
          </div>
          <span className="text-[11px] text-slate-500 block">Sum of all city stop budgets</span>
        </div>

        {/* Card 2: Total Spent / Estimated */}
        <div className="glass-card rounded-2xl p-5 border border-slate-800 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Spend / Estimated</span>
            {budget.is_over_budget && (
              <Badge variant="warning">Over Budget</Badge>
            )}
          </div>
          <div className={`text-2xl font-black ${budget.is_over_budget ? "text-red-400" : "text-emerald-400"}`}>
            {formatCurrency(budget.total)}
          </div>
          <span className="text-[11px] text-slate-500 block">Itinerary (${budget.total_itinerary_cost.toFixed(2)}) + Expenses (${budget.total_expenses_cost.toFixed(2)})</span>
        </div>

        {/* Card 3: Remaining / Deficit */}
        <div className="glass-card rounded-2xl p-5 border border-slate-800 space-y-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            {budget.remaining_budget < 0 ? "Budget Deficit" : "Remaining Budget"}
          </span>
          <div className={`text-2xl font-black ${budget.remaining_budget < 0 ? "text-red-400" : "text-brand-300"}`}>
            {budget.remaining_budget < 0 ? `-${formatCurrency(Math.abs(budget.remaining_budget))}` : formatCurrency(budget.remaining_budget)}
          </div>
          <span className="text-[11px] text-slate-500 block">
            {budget.allocated_budget > 0 ? `${(100 - budget.budget_usage_percentage).toFixed(1)}% headroom left` : "No limit set"}
          </span>
        </div>

        {/* Card 4: Daily Average */}
        <div className="glass-card rounded-2xl p-5 border border-slate-800 space-y-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Average Spend / Day</span>
          <div className="text-2xl font-black text-accent-400">
            {formatCurrency(budget.average_per_day)}
          </div>
          <span className="text-[11px] text-slate-500 block">Across {budget.days} trip {budget.days === 1 ? "day" : "days"}</span>
        </div>
      </div>

      {/* Budget Progress Bar (Allocated vs Spent) */}
      {budget.allocated_budget > 0 && (
        <div className="glass-panel rounded-2xl p-6 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-200">Overall Budget Utilization</span>
            <span className={`font-bold ${budget.is_over_budget ? "text-red-400" : "text-emerald-400"}`}>
              {formatCurrency(budget.total)} / {formatCurrency(budget.allocated_budget)} ({budget.budget_usage_percentage}%)
            </span>
          </div>
          <div className="w-full bg-slate-950 rounded-full h-3.5 overflow-hidden border border-slate-800 p-0.5">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                budget.is_over_budget ? "bg-gradient-to-r from-amber-500 to-red-500" : "bg-gradient-to-r from-emerald-500 to-teal-400"
              }`}
              style={{ width: `${Math.min(100, Math.max(0, budget.budget_usage_percentage))}%` }}
            />
          </div>
        </div>
      )}

      {/* Category Cost Breakdown Progress Bars (Edge Case 2.2 & 2.3) */}
      <div className="glass-panel rounded-2xl p-6 sm:p-8 border border-slate-800 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
            <PieChart className="w-5 h-5 text-brand-400" />
            <span>Category-Wise Spending Allocation</span>
          </h2>
          <span className="text-xs text-slate-400">
            Total Combined: <strong className="text-white">{formatCurrency(budget.total)}</strong>
          </span>
        </div>

        {budget.total === 0 ? (
          <div className="py-8 text-center border border-dashed border-slate-800 rounded-xl space-y-2">
            <DollarSign className="w-8 h-8 text-slate-600 mx-auto" />
            <p className="text-xs font-semibold text-slate-400">No expenses or estimated activity costs yet ($0.00)</p>
            <p className="text-[11px] text-slate-500">Scheduled items and logged expenses will appear here automatically.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {categoryItems.map((cat) => {
              const Icon = cat.icon;
              return (
                <div
                  key={cat.key}
                  className="bg-slate-900/80 rounded-xl p-4 border border-slate-800/80 space-y-3 hover:border-slate-700 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className={`p-1.5 rounded-lg ${cat.color}/20 text-white`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-bold text-slate-200">{cat.label}</span>
                    </div>
                    <span className="text-sm font-bold text-white">{formatCurrency(cat.amount)}</span>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
                    <div
                      className={`h-full ${cat.color} transition-all duration-500`}
                      style={{ width: `${Math.min(100, Math.max(0, cat.percent))}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-slate-400 font-semibold block text-right">
                    {cat.percent.toFixed(1)}% of total spend
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Logged Trip Expenses Table (Edge Case 2.5: Dynamic Recalculation on Delete) */}
      <div className="glass-panel rounded-2xl p-6 sm:p-8 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white">Custom Trip Expense Records ({expenses.length})</h3>
            <p className="text-xs text-slate-400">Explicit receipts and payments logged for this trip</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setFormError(null);
              setIsAddExpenseModalOpen(true);
            }}
            className="text-xs"
          >
            <Plus className="w-3.5 h-3.5 mr-1" />
            <span>Add Expense</span>
          </Button>
        </div>

        {expenses.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500 border border-dashed border-slate-800 rounded-xl">
            No custom expenses logged yet. Click "Add Expense" to record hotel receipts, flight tickets, dining, etc.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-slate-400 uppercase tracking-wider">
                <tr>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Description</th>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3 text-right">Amount</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {expenses.map((exp) => (
                  <tr key={exp.id} className="hover:bg-slate-900/40 transition-colors">
                    <td className="py-3 px-3">
                      <span className="capitalize font-semibold text-slate-300">{exp.category}</span>
                    </td>
                    <td className="py-3 px-3 text-slate-400">{exp.description || "-"}</td>
                    <td className="py-3 px-3 text-slate-400">{exp.expense_date || "-"}</td>
                    <td className="py-3 px-3 text-right font-bold text-emerald-400">{formatCurrency(exp.amount)}</td>
                    <td className="py-3 px-3 text-right">
                      <button
                        onClick={() => handleDeleteExpense(exp.id)}
                        disabled={isDeletingId === exp.id}
                        className="text-slate-500 hover:text-red-400 p-1.5 rounded hover:bg-slate-800 transition-colors disabled:opacity-50"
                        title="Delete expense"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal: Add Expense (Edge Case 2.1: Rejection of negative numbers) */}
      <Modal
        isOpen={isAddExpenseModalOpen}
        onClose={() => setIsAddExpenseModalOpen(false)}
        title="Record Trip Expense"
      >
        <form onSubmit={handleAddExpense} className="space-y-4">
          {formError && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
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
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-brand-500"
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

          <div className="pt-3 flex justify-end gap-2 border-t border-slate-800">
            <Button type="button" variant="ghost" onClick={() => setIsAddExpenseModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Save Expense
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

