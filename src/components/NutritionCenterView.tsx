import React, { useMemo, useState } from 'react';
import { BUDGET_PLAN_PRESETS } from '../data/nutrition';
import { FoodItem, MealSlot } from '../types/fitness';

interface NutritionCenterViewProps {
  foods: FoodItem[];
  initialTab?: 'meals' | 'protein' | 'budget';
}

export const NutritionCenterView: React.FC<NutritionCenterViewProps> = ({
  foods,
  initialTab = 'meals',
}) => {
  const [activeTab, setActiveTab] = useState<'meals' | 'protein' | 'budget'>(initialTab);
  const [mealFilter, setMealFilter] = useState<MealSlot>('Breakfast');
  const [dailyBudgetBdt, setDailyBudgetBdt] = useState<number>(250);

  const mealFoods = useMemo(
    () => foods.filter((f) => f.mealSlots.includes(mealFilter)),
    [foods, mealFilter],
  );

  const proteinFoods = useMemo(
    () => foods.filter((f) => f.category === 'Protein' || f.proteinGrams >= 10),
    [foods],
  );

  // Select best matching budget preset or dynamically scale meal plan to user's chosen daily BDT budget
  const activePreset = useMemo(() => {
    if (dailyBudgetBdt <= 185) return BUDGET_PLAN_PRESETS[0];
    if (dailyBudgetBdt <= 325) return BUDGET_PLAN_PRESETS[1];
    return BUDGET_PLAN_PRESETS[2];
  }, [dailyBudgetBdt]);

  const budgetMealBreakdown = useMemo(() => {
    const resolveList = (ids: string[]) =>
      ids.map((id) => foods.find((f) => f.id === id)).filter((x): x is FoodItem => Boolean(x));

    const breakfast = resolveList(activePreset.breakfastIds);
    const lunch = resolveList(activePreset.lunchIds);
    const dinner = resolveList(activePreset.dinnerIds);
    const snack = resolveList(activePreset.snackIds);
    const all = [...breakfast, ...lunch, ...dinner, ...snack];

    const totalCost = all.reduce((sum, f) => sum + f.estimatedBdtPrice, 0);
    const totalProtein = all.reduce((sum, f) => sum + f.proteinGrams, 0);
    const totalCalories = all.reduce((sum, f) => sum + f.calories, 0);
    const totalCarbs = all.reduce((sum, f) => sum + f.carbsGrams, 0);
    const totalFat = all.reduce((sum, f) => sum + f.fatGrams, 0);

    return { breakfast, lunch, dinner, snack, totalCost, totalProtein, totalCalories, totalCarbs, totalFat };
  }, [foods, activePreset]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-red-500 uppercase tracking-wider">Nutrition & Diet System</p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-white mt-1">
            Nutrition Center &amp; Bangladesh Budget Plans
          </h1>
          <p className="text-sm text-zinc-400 mt-1.5 max-w-3xl">
            Structured meals, protein benchmarks, and affordable Dhaka market meal plans in Bangladeshi Taka (BDT).
            Nutritional values reference USDA / INFS food composition tables; market prices are Dhaka retail estimates.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-zinc-900 border border-white/10 rounded-lg shrink-0">
          {(
            [
              ['meals', 'Breakfast · Lunch · Dinner'],
              ['protein', 'Protein Guide'],
              ['budget', 'BDT Budget Plans'],
            ] as const
          ).map(([tabId, label]) => (
            <button
              key={tabId}
              onClick={() => setActiveTab(tabId)}
              className={`px-3 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === tabId ? 'bg-red-600 text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: BREAKFAST / LUNCH / DINNER */}
      {activeTab === 'meals' && (
        <div className="space-y-5">
          <div className="flex items-center gap-1.5 bg-zinc-900 p-1 rounded-lg border border-white/10 w-fit">
            {(['Breakfast', 'Lunch', 'Dinner', 'Snack'] as MealSlot[]).map((slot) => (
              <button
                key={slot}
                onClick={() => setMealFilter(slot)}
                className={`px-4 py-2 rounded-md text-xs font-semibold transition-colors ${
                  mealFilter === slot ? 'bg-white text-zinc-950' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {slot}
              </button>
            ))}
          </div>

          <div className="p-4 rounded-xl bg-zinc-900/60 border border-white/10 text-sm text-zinc-300">
            {mealFilter === 'Breakfast' &&
              'Breakfast Focus: Pair fast-digesting protein (eggs, milk) with complex carbohydrates (whole-wheat ruti, oats, banana) to fuel morning training.'}
            {mealFilter === 'Lunch' &&
              'Lunch Focus: Balanced muscle-building plates combining parboiled rice, lean chicken/fish/soya, red lentils (masoor dal), and seasonal leafy vegetables.'}
            {mealFilter === 'Dinner' &&
              'Dinner Focus: Lightweight, recovery-oriented protein and fiber options (eggs, chicken breast, fish, ruti, greens) for overnight tissue repair.'}
            {mealFilter === 'Snack' &&
              'Snack Focus: Convenient high-protein, high-micronutrient snacks like roasted peanuts, boiled chickpeas (chola), milk, or soya.'}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {mealFoods.map((food) => (
              <div
                key={food.id}
                className="p-5 rounded-xl bg-zinc-900/75 border border-white/10 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-zinc-400">
                    <span className="text-red-400 font-medium">{food.category}</span>
                    <span className="font-mono-tabular font-semibold text-white">~৳{food.estimatedBdtPrice}</span>
                  </div>
                  <h3 className="font-display text-2xl font-bold text-white mt-1">{food.name}</h3>
                  <p className="text-xs text-zinc-400">{food.localName} · {food.servingLabel}</p>
                </div>

                <div className="grid grid-cols-4 gap-2 pt-3 border-t border-white/10 text-center">
                  <div>
                    <div className="text-[11px] text-zinc-400">Protein</div>
                    <div className="font-mono-tabular text-sm font-bold text-white">{food.proteinGrams}g</div>
                  </div>
                  <div>
                    <div className="text-[11px] text-zinc-400">Carbs</div>
                    <div className="font-mono-tabular text-sm font-semibold text-zinc-200">{food.carbsGrams}g</div>
                  </div>
                  <div>
                    <div className="text-[11px] text-zinc-400">Fat</div>
                    <div className="font-mono-tabular text-sm font-semibold text-zinc-200">{food.fatGrams}g</div>
                  </div>
                  <div>
                    <div className="text-[11px] text-zinc-400">Calories</div>
                    <div className="font-mono-tabular text-sm font-bold text-red-400">{food.calories}</div>
                  </div>
                </div>

                <p className="text-[11px] text-zinc-500">{food.priceUnitNote}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: PROTEIN GUIDE */}
      {activeTab === 'protein' && (
        <div className="space-y-4">
          <div className="overflow-x-auto rounded-xl border border-white/10 bg-zinc-900/70">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-xs text-zinc-400 bg-zinc-950/60">
                  <th className="py-3.5 px-4 font-semibold">Protein Source</th>
                  <th className="py-3.5 px-4 font-semibold">Portion Size</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Protein</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Calories</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Est. Cost (BDT)</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Protein / ৳10</th>
                  <th className="py-3.5 px-4 font-semibold">Reference Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-sm">
                {proteinFoods.map((food) => {
                  const proteinPer10Bdt = ((food.proteinGrams / Math.max(1, food.estimatedBdtPrice)) * 10).toFixed(1);
                  return (
                    <tr key={food.id} className="hover:bg-zinc-900/90 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-white">{food.name}</div>
                        <div className="text-xs text-zinc-400">{food.localName}</div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-zinc-300">{food.servingLabel}</td>
                      <td className="py-3.5 px-4 text-right font-mono-tabular font-bold text-white">
                        {food.proteinGrams.toFixed(1)}g
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono-tabular text-zinc-300">
                        {food.calories} kcal
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono-tabular font-semibold text-red-400">
                        ৳{food.estimatedBdtPrice}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono-tabular text-zinc-200">
                        {proteinPer10Bdt}g
                      </td>
                      <td className="py-3.5 px-4 text-xs text-zinc-500">{food.sourceNote}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-zinc-500">
            Note: Protein efficiency (grams per ৳10) helps athletes in Bangladesh combine affordable staples like soya chunks, masoor dal, eggs, and tilapia/rohu fish to hit daily protein targets (1.6–2.0 g/kg bodyweight).
          </p>
        </div>
      )}

      {/* TAB 3: BANGLADESH BUDGET DIET PLANS */}
      {activeTab === 'budget' && (
        <div className="space-y-6">
          <div className="bg-zinc-900/75 border border-white/10 rounded-xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-white">Select Your Daily Food Budget (BDT)</h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Choose a target daily budget to view a complete Breakfast, Lunch, Dinner &amp; Snack plan for Bangladesh.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {[150, 250, 400].map((amt) => (
                  <button
                    key={amt}
                    onClick={() => setDailyBudgetBdt(amt)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-mono-tabular font-semibold transition-colors ${
                      dailyBudgetBdt === amt
                        ? 'bg-red-600 text-white'
                        : 'bg-zinc-950 text-zinc-300 border border-white/10 hover:border-red-500/50'
                    }`}
                  >
                    ৳{amt}/day · ৳{(amt * 30).toLocaleString()}/mo
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-4">
              <label htmlFor="budget-slider" className="text-xs text-zinc-400 whitespace-nowrap">
                Custom Budget:
              </label>
              <input
                id="budget-slider"
                type="range"
                min={120}
                max={500}
                step={10}
                value={dailyBudgetBdt}
                onChange={(e) => setDailyBudgetBdt(Number(e.target.value))}
                className="flex-1 accent-red-600"
              />
              <span className="font-mono-tabular text-sm font-bold text-white whitespace-nowrap">
                ৳{dailyBudgetBdt}/day
              </span>
            </div>

            {/* Summary KPI Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="p-3.5 rounded-lg bg-zinc-950 border border-white/10">
                <div className="text-xs text-zinc-400">Est. Daily Cost</div>
                <div className="font-mono-tabular text-xl font-bold text-white mt-0.5">
                  ৳{budgetMealBreakdown.totalCost}
                </div>
              </div>
              <div className="p-3.5 rounded-lg bg-zinc-950 border border-white/10">
                <div className="text-xs text-zinc-400">Est. Monthly Cost (30d)</div>
                <div className="font-mono-tabular text-xl font-bold text-red-400 mt-0.5">
                  ৳{(budgetMealBreakdown.totalCost * 30).toLocaleString()}
                </div>
              </div>
              <div className="p-3.5 rounded-lg bg-zinc-950 border border-white/10">
                <div className="text-xs text-zinc-400">Daily Protein</div>
                <div className="font-mono-tabular text-xl font-bold text-white mt-0.5">
                  {budgetMealBreakdown.totalProtein.toFixed(0)}g
                </div>
              </div>
              <div className="p-3.5 rounded-lg bg-zinc-950 border border-white/10">
                <div className="text-xs text-zinc-400">Daily Calories</div>
                <div className="font-mono-tabular text-xl font-bold text-white mt-0.5">
                  {budgetMealBreakdown.totalCalories} kcal
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(
              [
                ['Breakfast', budgetMealBreakdown.breakfast],
                ['Lunch', budgetMealBreakdown.lunch],
                ['Dinner', budgetMealBreakdown.dinner],
                ['Snack & Recovery', budgetMealBreakdown.snack],
              ] as const
            ).map(([slotName, items]) => (
              <div key={slotName} className="p-5 rounded-xl bg-zinc-900/70 border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-2xl font-bold text-white">{slotName}</h3>
                  <span className="font-mono-tabular text-xs font-semibold text-red-400">
                    ~৳{items.reduce((s, f) => s + f.estimatedBdtPrice, 0)}
                  </span>
                </div>
                <div className="divide-y divide-white/5">
                  {items.map((item) => (
                    <div key={item.id} className="py-2.5 flex items-center justify-between gap-3">
                      <div>
                        <div className="text-sm font-medium text-white">{item.name}</div>
                        <div className="text-xs text-zinc-400">
                          {item.localName} · {item.servingLabel}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-mono-tabular text-xs font-bold text-white">
                          {item.proteinGrams}g P · {item.calories} kcal
                        </div>
                        <div className="font-mono-tabular text-xs text-zinc-400">~৳{item.estimatedBdtPrice}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
