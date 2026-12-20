<script setup>
    import { computed, onMounted ,ref ,watch } from 'vue'
    import { useOrdersStore } from '@/stores/orders'
    import { useAuthStore } from '@/stores/auth'
    const store = useOrdersStore()
    const auth = useAuthStore()

    const orderMappingData = ref(null)
    const props = defineProps({
        itemId: { type: [String, Number, null], default: null }
    })

    watch(
        () => props.itemId,
        (newVal, oldVal) => {if (newVal) loadItemData(newVal)},
        { immediate: true } // also runs once on mount, in case the prop already has a value
    )

    function reloadList()
    {
        loadItemData(itemId);
    }
    async function loadItemData(id) {
        
        orderMappingData.value = [];
        orderMappingData.value = await store.loadOrderData(id,"xMflowOrderMapping");
    }
    const orderMapping = computed(() => 
    {
        return orderMappingData.value;
    })


    // api example 
    //https://mflow-ds.mis-implants.com/mflow/xMflowOrderMapping/30468
    //response:
    //"{\"CaseId\":null,\"CaseOrderId\":null,\"CustomerIdOrReference\":\"US114323\",\"CustomerName\":\"Ariel Raigrodski\",\"CountryCode\":\"US\",\"PurchaseOrderNumber\":\"KH\",\"OrderEntry\":{\"OrderEntrySystem\":\"MIS\",\"OrderEntryOrderId\":\"30468\",\"SystemInstance\":null,\"SystemEnvironment\":\"Production\",\"OrderEntryDate\":\"2026-07-27T17:39:40.3691447+00:00\",\"EnteredBy\":\"drraigrodski@ARIdentistrynorthwest.com\"},\"CaseOrderStatus\":15,\"CustomersOrderInfo\":{\"CustomersOrderNotes\":\"5.7 X 1.5 connect abutment\",\"CustomersOrderReference\":\"KH02091960\",\"CustomersPurchaseOrderNumber\":null},\"ParentOrder\":null,\"Delivery\":{\"DeliveryAddress\":{\"Name\":\"Ariel Raigrodski\",\"AttentionName\":null,\"PhoneNumber\":\"12062343340\",\"AddressLine1\":\"19020 33rd Ave West STE 200\",\"AddressLine2\":\"\",\"AddressLine3\":null,\"City\":\"Lynnwood\",\"State\":\"WA\",\"PostalCode\":\"98036\",\"CountryCode\":\"US\",\"CountryName\":\"UNITED STATES\"},\"PreferedDeliveryMethod\":0},\"Files\":null,\"Billing\":null,\"Scans\":null,\"DesignApproval\":{\"CustomerApprovalRequired\":true,\"NotificationEmailAddress\":null},\"OrderItems\":[{\"CaseOrderItemId\":null,\"ParentCaseOrderItemId\":null,\"ItemIdOrReference\":\"37000\",\"Quantity\":1.0,\"VoucherReference\":null,\"ItemTypeData\":{\"ItemTypeId\":\"c6dd2478-dfd3-4940-9e38-0ad0130f6c86\",\"Version\":\"1.0.0\",\"Data\":\"{\\\"$type\\\":\\\"DentsplySirona.Digital.ItemTypes.SurgicalGuides.SurgicalGuide, DentsplySirona.Digital.ItemTypes.SurgicalGuides\\\",\\\"BundleType\\\":\\\"None\\\",\\\"GuideType\\\":\\\"Physical\\\",\\\"Material\\\":\\\"Polyjet\\\",\\\"SurgiGuideType\\\":\\\"Mis\\\",\\\"SurgiGuideSubType\\\":\\\"VALPCKSTD\\\",\\\"SurgiGuideSubTypeReference\\\":null,\\\"ConversionService\\\":false,\\\"Demo\\\":false,\\\"Waiver\\\":false,\\\"AbutmentLab\\\":null,\\\"SpecialDesign\\\":null,\\\"Jaw\\\":\\\"Maxilla\\\",\\\"AlternativePlanningAllowed\\\":false,\\\"DealerBuilds\\\":false,\\\"Fixation\\\":false,\\\"CustomerApprovalRequired\\\":false,\\\"CustomerPlanning\\\":false,\\\"NumberOfDrillGuides\\\":1,\\\"NumberOfImplants\\\":0,\\\"NumberAbutments\\\":0,\\\"NumberOfPieces\\\":0,\\\"NumberOfExtractions\\\":0,\\\"NumberOfFixationScrews\\\":0,\\\"PlanningFileName\\\":null,\\\"UrgencyOrder\\\":false,\\\"RequestedDeliveryDate\\\":\\\"0001-01-01T00:00:00\\\",\\\"TypeOfPlasterModel\\\":\\\"DigitalNotInPlanning\\\",\\\"PlasterCastReference\\\":null,\\\"CustomerDesign\\\":false,\\\"TypeOfSupport\\\":\\\"Tooth\\\",\\\"ManufacturingOrderNumber\\\":null,\\\"SplitGuide\\\":false,\\\"ScanningProcedure\\\":\\\"None\\\",\\\"Remake\\\":\\\"No\\\",\\\"SendImage\\\":\\\"HoldCase_Sen\\\",\\\"SmartFix\\\":false,\\\"ProceedWithThisPlanning\\\":false,\\\"Voucher\\\":false,\\\"SurgeryDate\\\":\\\"13 August 2026\\\",\\\"CustomerFolderPath\\\":null,\\\"DealerFolderPath\\\":null,\\\"HardwareForThisGuide\\\":\\\"None\\\",\\\"Division\\\":\\\"NotSet\\\",\\\"Restorations\\\":null,\\\"Extractions\\\":null,\\\"SurgicalGuideImplants\\\":{\\\"$type\\\":\\\"System.Collections.Generic.List`1[[DentsplySirona.Digital.ItemTypes.SurgicalGuides.SurgicalGuideImplant, DentsplySirona.Digital.ItemTypes.SurgicalGuides]], mscorlib\\\",\\\"$values\\\":[{\\\"$type\\\":\\\"DentsplySirona.Digital.ItemTypes.SurgicalGuides.SurgicalGuideImplant, DentsplySirona.Digital.ItemTypes.SurgicalGuides\\\",\\\"ToothId\\\":14,\\\"ImplantLocationType\\\":\\\"US\\\",\\\"Tooth\\\":{\\\"$type\\\":\\\"DentsplySirona.Digital.Core.Models.ToothNumbers.ToothNumber, DentsplySirona.Digital.Contracts\\\",\\\"ToothId\\\":14,\\\"ToothIdIso\\\":26,\\\"UsLabel\\\":\\\"14\\\",\\\"IsoLabel\\\":\\\"26\\\",\\\"CombinedLabel\\\":\\\"14/26\\\",\\\"DentalNotation\\\":\\\"US\\\",\\\"ToothIdOriginal\\\":14},\\\"BrandName\\\":\\\"C1 Ã˜5 8 mm\\\",\\\"Label\\\":\\\"14\\\",\\\"UnitType\\\":\\\"Implant\\\",\\\"Abutment\\\":null,\\\"Details\\\":\\\"\\\",\\\"Id\\\":null}]},\\\"Id\\\":null}\"}}]}"
</script>

<template>
    <div class="order-tab-content">
        <div class="mapping-content">
            <textarea v-model="orderMapping"></textarea>
        </div>
    </div>
</template>

<style scoped>  
    .mapping-content
    {
        padding: 12px;
        border: solid 1px #eee;
        width: 100%;
        height: 500px;
    }
    .mapping-content textarea
    {
        border-radius: 10px;
        width: 100%;
        height: 100%;
        padding: 5px;
    }


</style>