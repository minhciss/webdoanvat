import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import PromotionOverview from './promotions/PromotionOverview';
import ProductDiscountView from './promotions/ProductDiscountView';
import InvoiceDiscountView from './promotions/InvoiceDiscountView';
import SingleUseVoucherView from './promotions/SingleUseVoucherView';
import PromotionProgramModal from './promotions/PromotionProgramModal';

export default function AdminVouchers() {
  const {
    adminTab,
    setAdminTab,
    products,
    showToast,
    productPromotions,
    selectedPromotionId,
    setSelectedPromotionId,
    addProductPromotion,
    updateProductPromotion,
    deleteProductPromotion,
    toggleProductPromotionStatus,
    upsertProductInPromotion,
    removeProductFromPromotion,
    invoiceTiers,
    createInvoiceTier,
    updateInvoiceTier,
    deleteInvoiceTier,
    toggleInvoiceTier,
    singleUseCampaigns,
    createSingleUseCampaign,
    toggleSingleUseCampaignStatus,
    deleteSingleUseCampaign,
    addSingleUseVoucher,
    deleteSingleUseVoucher,
    toggleSingleUseVoucher,
  } = useApp();

  const [copiedCode, setCopiedCode] = useState(null);
  const [programModal, setProgramModal] = useState({ open: false, editingPromo: null });

  const activePromoId = useMemo(() => {
    if (selectedPromotionId && productPromotions.some((p) => p.id === selectedPromotionId)) {
      return selectedPromotionId;
    }
    return productPromotions[0]?.id || null;
  }, [selectedPromotionId, productPromotions]);

  useEffect(() => {
    if (!selectedPromotionId && productPromotions[0]?.id) {
      setSelectedPromotionId(productPromotions[0].id);
    }
  }, [selectedPromotionId, productPromotions, setSelectedPromotionId]);

  const handleCopy = (codeText, label = 'mã voucher') => {
    try {
      if (navigator?.clipboard?.writeText) {
        navigator.clipboard.writeText(codeText);
      }
    } catch {
      // ignore clipboard errors
    }
    setCopiedCode(codeText);
    showToast(`Đã sao chép ${label}: ${codeText}`);
    setTimeout(() => setCopiedCode(null), 2500);
  };

  const handleNavigateSubTab = (subTabId, promoId = null) => {
    if (promoId) setSelectedPromotionId(promoId);
    setAdminTab(subTabId);
  };

  const handleSaveProgram = async (payload) => {
    if (programModal.editingPromo) {
      await updateProductPromotion(programModal.editingPromo.id, payload);
    } else {
      await addProductPromotion(payload);
    }
    setProgramModal({ open: false, editingPromo: null });
  };

  const handleDeleteProgram = async (promoId) => {
    await deleteProductPromotion(promoId);
    setProgramModal({ open: false, editingPromo: null });
  };

  return (
    <>
      {adminTab === 'vouchers' && (
        <PromotionOverview
          promotions={productPromotions}
          products={products}
          invoiceTiers={invoiceTiers}
          singleUseCampaigns={singleUseCampaigns}
          selectedPromoId={activePromoId}
          onSelectPromo={setSelectedPromotionId}
          onOpenCreatePromo={() => setProgramModal({ open: true, editingPromo: null })}
          onOpenEditPromo={(promo) => setProgramModal({ open: true, editingPromo: promo })}
          onNavigateSubTab={handleNavigateSubTab}
          onCopyCode={handleCopy}
          copiedCode={copiedCode}
        />
      )}

      {adminTab === 'promo-products' && (
        <ProductDiscountView
          promotions={productPromotions}
          products={products}
          selectedPromoId={activePromoId}
          onSelectPromo={setSelectedPromotionId}
          onBackOverview={() => setAdminTab('vouchers')}
          onOpenCreatePromo={() => setProgramModal({ open: true, editingPromo: null })}
          onTogglePromoStatus={toggleProductPromotionStatus}
          onUpsertProductItem={upsertProductInPromotion}
          onRemoveProductItem={removeProductFromPromotion}
        />
      )}

      {adminTab === 'promo-invoices' && (
        <InvoiceDiscountView
          promotions={productPromotions}
          invoiceTiers={invoiceTiers}
          selectedPromoId={activePromoId}
          onSelectPromo={setSelectedPromotionId}
          onBackOverview={() => setAdminTab('vouchers')}
          onCreateTier={createInvoiceTier}
          onUpdateTier={updateInvoiceTier}
          onDeleteTier={deleteInvoiceTier}
          onToggleTier={toggleInvoiceTier}
        />
      )}

      {adminTab === 'promo-vouchers' && (
        <SingleUseVoucherView
          promotions={productPromotions}
          singleUseCampaigns={singleUseCampaigns}
          selectedPromoId={activePromoId}
          onSelectPromo={setSelectedPromotionId}
          onBackOverview={() => setAdminTab('vouchers')}
          onCreateCampaign={createSingleUseCampaign}
          onToggleCampaignStatus={toggleSingleUseCampaignStatus}
          onDeleteCampaign={deleteSingleUseCampaign}
          onAddSingleVoucher={addSingleUseVoucher}
          onDeleteSingleVoucher={deleteSingleUseVoucher}
          onToggleSingleVoucher={toggleSingleUseVoucher}
          onCopyCode={handleCopy}
          copiedCode={copiedCode}
          showToast={showToast}
        />
      )}

      {programModal.open && (
        <PromotionProgramModal
          key={programModal.editingPromo?.id || 'create-new'}
          editingPromo={programModal.editingPromo}
          onClose={() => setProgramModal({ open: false, editingPromo: null })}
          onSave={handleSaveProgram}
          onDelete={handleDeleteProgram}
          products={products}
        />
      )}
    </>
  );
}
