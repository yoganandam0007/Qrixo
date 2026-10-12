import React, { useState } from 'react';
import { Check, ArrowRight, X, CheckCircle2, Sparkles, UserCheck } from 'lucide-react';
import { storageService } from '../services/storage';
import { UPIPaymentModal } from '../components/pricing/UPIPaymentModal';

interface PricingPageProps {
  currentUser?: { name: string; email: string; plan?: 'free' | 'pro' | 'business' } | null;
  onOpenAuth?: () => void;
  onUpdatePlan?: (plan: 'free' | 'pro' | 'business') => Promise<void> | void;
}

export const PricingPage: React.FC<PricingPageProps> = ({
  currentUser,
  onOpenAuth,
  onUpdatePlan,
}) => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');
  const [successPlanName, setSuccessPlanName] = useState<string | null>(null);
  const [paymentPlan, setPaymentPlan] = useState<'pro' | 'business' | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  const activePlan = currentUser?.plan || storageService.getUserPlan() || 'free';

  const plans = [
    {
      id: 'free',
      name: 'Starter',
      priceMonthly: 0,
      priceAnnual: 0,
      description: 'Ideal for individuals and students needing fast static QR codes with zero server dependence.',
      badge: 'Free Forever',
      features: [
        'Local storage library (up to 10 static QR codes)',
        'All 12 data types (URL, Wi-Fi, vCard, UPI, etc.)',
        'Advanced visual customization & colors',
        'Custom logo & icon upload',
        'Standard PNG & SVG downloads',
        'No sign-up required',
      ],
      notIncluded: [
        'Unlimited static QR library storage',
        'Dynamic editable redirect links',
        'Scan analytics & visitor telemetry',
        'Team folders & cloud sync across devices',
      ],
      highlighted: false,
    },
    {
      id: 'pro',
      name: 'Pro Studio',
      priceMonthly: 29,
      priceAnnual: 19,
      description: 'Perfect for creators, independent cafes, shops, and marketing campaigns.',
      badge: 'Most Popular',
      features: [
        'Everything in Starter',
        'Unlimited static QR codes in library',
        '10 Dynamic QR codes with editable destinations',
        'Full scan analytics (devices, OS, cities)',
        'Ultra-high resolution PNG export (up to 4096px)',
        'Cloud sync across all your devices',
        'Pause & resume live dynamic links anytime',
      ],
      notIncluded: [
        'Custom brand vanity domains',
        'Multi-seat team collaboration',
      ],
      highlighted: true,
    },
    {
      id: 'business',
      name: 'Business',
      priceMonthly: 79,
      priceAnnual: 59,
      description: 'For agencies, multi-location brands, and enterprise marketing teams.',
      badge: 'Teams & Scale',
      features: [
        'Everything in Pro Studio',
        'Unlimited Dynamic QR codes',
        'Unlimited static QR library storage',
        'Multi-seat workspace sharing',
        'Custom vanity branded redirect domains',
        'Priority email & chat engineering support',
        '99.9% redirect uptime SLA',
      ],
      notIncluded: [],
      highlighted: false,
    },
  ];

  const handleSelectPlan = async (planId: 'free' | 'pro' | 'business') => {
    if (planId === activePlan) return;

    if (planId === 'pro' || planId === 'business') {
      setPaymentPlan(planId);
      return;
    }

    // Downgrade or switch to free
    setIsUpdating(true);
    try {
      if (onUpdatePlan) {
        await onUpdatePlan('free');
      }
      setSuccessPlanName('Starter');
    } catch (err: any) {
      alert(err?.message || 'Failed to update account plan');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto pb-8 mb-8 border-b border-google-border dark:border-google-dark-border">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/40 text-google-blue text-xs font-semibold mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Affordable & Accessible Pricing</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-google-text dark:text-google-dark-text tracking-tight">
          Simple plans for every project.
        </h1>
        <p className="text-sm text-google-secondary dark:text-google-dark-secondary mt-2 leading-relaxed">
          Static QR code generation is 100% free with up to 10 saved codes. Connect a plan to your account for unlimited storage and dynamic editable routing.
        </p>

        {/* User Account Status Indicator */}
        <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-gray-100 dark:bg-google-dark-elevated text-xs text-google-secondary">
          <UserCheck className="w-3.5 h-3.5 text-google-blue" />
          {currentUser ? (
            <span>
              Connected as <span className="font-semibold text-google-text dark:text-google-dark-text">{currentUser.name}</span> &bull; Current Plan:{' '}
              <span className="font-bold text-google-blue uppercase">{activePlan}</span>
            </span>
          ) : (
            <span>
              Not logged in &bull; Using <span className="font-semibold text-google-text dark:text-google-dark-text">Starter Free Plan</span> (10 codes){' '}
              {onOpenAuth && (
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="ml-1 text-google-blue font-semibold hover:underline"
                >
                  (Sign In)
                </button>
              )}
            </span>
          )}
        </div>

        {/* Monthly / Annual Toggle */}
        <div className="mt-6 flex justify-center">
          <div className="inline-flex items-center p-1 bg-gray-100 dark:bg-google-dark-elevated rounded-xl border border-google-border dark:border-google-dark-border">
            <button
              type="button"
              onClick={() => setBillingCycle('monthly')}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                billingCycle === 'monthly'
                  ? 'bg-white dark:bg-google-dark-surface shadow-xs text-google-text dark:text-google-dark-text'
                  : 'text-google-secondary'
              }`}
            >
              Monthly Billing
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle('annual')}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                billingCycle === 'annual'
                  ? 'bg-white dark:bg-google-dark-surface shadow-xs text-google-text dark:text-google-dark-text'
                  : 'text-google-secondary'
              }`}
            >
              <span>Annual Billing</span>
              <span className="text-[10px] font-bold text-google-success bg-green-100 dark:bg-green-950/50 px-1.5 py-0.5 rounded-md">
                Save 30%
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Pricing Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {plans.map((plan) => {
          const price = billingCycle === 'annual' ? plan.priceAnnual : plan.priceMonthly;
          const isActive = plan.id === activePlan;

          return (
            <div
              key={plan.id}
              className={`rounded-2xl border p-6 flex flex-col justify-between transition-all ${
                isActive
                  ? 'border-google-success ring-2 ring-google-success/20 bg-white dark:bg-google-dark-surface shadow-md relative'
                  : plan.highlighted
                  ? 'border-google-blue ring-2 ring-google-blue/20 bg-white dark:bg-google-dark-surface shadow-md relative'
                  : 'border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface shadow-sm'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-google-blue uppercase tracking-wider">
                    {plan.name}
                  </span>
                  {isActive ? (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-green-100 dark:bg-green-950/50 text-google-success flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      Active
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gray-100 dark:bg-google-dark-elevated text-google-secondary">
                      {plan.badge}
                    </span>
                  )}
                </div>

                <div className="flex items-baseline gap-1 my-3">
                  <span className="text-3xl font-extrabold text-google-text dark:text-google-dark-text font-mono">
                    ₹{price}
                  </span>
                  <span className="text-xs text-google-secondary">
                    {price === 0 ? 'forever' : '/ month'}
                  </span>
                </div>

                <p className="text-xs text-google-secondary dark:text-google-dark-secondary mb-6 leading-relaxed">
                  {plan.description}
                </p>

                <div className="space-y-2.5 pt-4 border-t border-google-border dark:border-google-dark-border">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-google-secondary block">
                    What&apos;s Included:
                  </span>
                  {plan.features.map((feat) => (
                    <div key={feat} className="flex items-start gap-2 text-xs text-google-text dark:text-google-dark-text">
                      <Check className="w-4 h-4 text-google-success shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}

                  {plan.notIncluded.map((feat) => (
                    <div key={feat} className="flex items-start gap-2 text-xs text-gray-400 dark:text-gray-600 line-through">
                      <X className="w-4 h-4 shrink-0 mt-0.5 opacity-60" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-google-border dark:border-google-dark-border">
                {isActive ? (
                  <button
                    type="button"
                    disabled
                    className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold bg-green-50 dark:bg-green-950/40 text-google-success border border-green-200 dark:border-green-800 flex items-center justify-center gap-1.5 cursor-default"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Current Active Plan</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={isUpdating}
                    onClick={() => handleSelectPlan(plan.id as any)}
                    className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 ${
                      plan.highlighted
                        ? 'bg-google-blue hover:bg-google-blue-hover text-white shadow-sm'
                        : 'border border-google-border dark:border-google-dark-border hover:bg-google-hover text-google-text dark:text-google-dark-text'
                    }`}
                  >
                    <span>
                      {!currentUser
                        ? plan.id === 'free'
                          ? 'Activate Free'
                          : 'Sign In to Upgrade'
                        : plan.id === 'free'
                        ? 'Switch to Free'
                        : `Upgrade to ${plan.name}`}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* FAQ Banner */}
      <div className="bg-white dark:bg-google-dark-surface rounded-2xl border border-google-border dark:border-google-dark-border p-6 shadow-sm">
        <h3 className="font-bold text-base text-google-text dark:text-google-dark-text mb-4">
          Frequently Asked Questions About Billing & Storage
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-google-secondary dark:text-google-dark-secondary">
          <div>
            <h4 className="font-semibold text-google-text dark:text-google-dark-text mb-1">
              What is the Free plan static QR storage limit?
            </h4>
            <p className="leading-relaxed">
              On the Free Starter plan, you can store up to 10 static QR codes in your local browser library. Upgrading to Pro Studio unlocks unlimited static QR storage.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-google-text dark:text-google-dark-text mb-1">
              Do printed static QR codes ever expire?
            </h4>
            <p className="leading-relaxed">
              Never. Static QR codes encode the data directly into the pixel grid. They work permanently and independently forever.
            </p>
          </div>
        </div>
      </div>

      {/* Plan Connected Success Modal */}
      {successPlanName && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white dark:bg-google-dark-surface rounded-2xl border border-google-border p-6 max-w-sm w-full shadow-xl text-center">
            <div className="w-12 h-12 rounded-full bg-green-100 text-google-success flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-base text-google-text dark:text-google-dark-text">
              Plan Successfully Connected!
            </h3>
            <p className="text-xs text-google-secondary dark:text-google-dark-secondary mt-2 leading-relaxed">
              Your account is now upgraded to the <span className="font-semibold text-google-text dark:text-google-dark-text">{successPlanName}</span> plan with all features immediately unlocked.
            </p>
            <div className="mt-6">
              <button
                type="button"
                onClick={() => setSuccessPlanName(null)}
                className="w-full py-2.5 px-4 rounded-xl bg-google-blue text-white text-xs font-semibold hover:bg-google-blue-hover transition-colors"
              >
                Continue to Studio
              </button>
            </div>
          </div>
        </div>
      )}

      {/* UPI Payment Modal */}
      {paymentPlan && (
        <UPIPaymentModal
          isOpen={!!paymentPlan}
          onClose={() => setPaymentPlan(null)}
          plan={paymentPlan}
          billingCycle={billingCycle}
          currentUser={currentUser}
          onPaymentSuccess={async (upgradedPlan) => {
            setSuccessPlanName(upgradedPlan === 'business' ? 'Business Enterprise' : 'Pro Studio');
            setPaymentPlan(null);
            if (onUpdatePlan) {
              await onUpdatePlan(upgradedPlan);
            }
          }}
        />
      )}
    </div>
  );
};
