<script setup>
    import { computed, ref ,onMounted,watch} from 'vue'
    import { storeToRefs } from 'pinia'
    
    //ORDER DATA
    import { useOrdersStore } from '@/stores/orders'
    import { useOrderStore } from '@/stores/order'    
    const ordersStore = useOrdersStore();
    const orderStore = useOrderStore();
    const orderData = computed(() => orderStore.orderData);

    //components
    import UxPill           from '@/components/UxPill.vue'
    import UxAutocomplete   from '@/components/UxAutocomplete.vue'
    import UxCheck          from '@/components/UxCheck.vue'
    import SectionCard      from '@/components/SectionCard.vue'
    import FormField        from '@/components/FormField.vue'
    import BaseButton       from '@/components/BaseButton.vue'
    import UxUploadBar      from '@/components/UxUploadBar.vue'
    import UxUploadedFile   from '@/components/UxUploadedFile.vue'    
    import PlanningPlan     from '@/views/client/wizard/com/PlanningPlan.vue'

    //DELETE FILE FROM THE LIST
    function removeFile(FileName) 
    {
        const order = orderData.value?.Order
        if (!order) return
        order.MediaFiles = order.MediaFiles.filter((f) => f.FileName !== FileName)
    }    

    const agree1 = ref(false)
    const agree2 = ref(false)

    const planMode = ref(-1)
    function setPlanChange(mode)
    {
        planMode.value = mode;
    }    



    ////////////////////////////////////////////////////////////////////////
    //  FILE UPLOAD HANDLERS
    ////////////////////////////////////////////////////////////////////////
    const uploadProgress = ref(0)
    async function uploadFileToApi(file,apiController,onProgress) 
    {
        var OrderID = orderData.value.Order.Order.WO_ID;
        const handleProgress = (pct) => {
            uploadProgress.value = pct  // container's own tracking
            onProgress?.(pct)
            //onprogress(pct)             // still forward to the button so it updates its % text too
            console.log('>>> Upload progress in container:', pct)            
        }
        // pass YOUR callback down into the store action
        // (instead of, or in addition to, the button's own onProgress)
        return await ordersStore.uploadOrderFile(OrderID,apiController, file, handleProgress)
    }    
    const uploadedFiles = ref([])
    /*
        UPLOAD THE SCAN AND ADD THE RESPONSE FILE TO THE LIST
        in this function, after the file was uploded i receive this response for example:
        [{"FileID":-1,"OrderId":0,"FileScanResultTypeId":-1,"FileProccessingTypeId":-1,
        "OpswatDataId":"bb15280354bd45e695bf587f887c8b1e",
        "OpswatSha256":null,"FileName":"2fca99ed-ba40-41f4-a2d5-9be743e68cfa",
        "FileType":5,
        "Path":"\\\\miswebsitestorage.file.core.windows.net\\mis-sharediis\\mflow-ds.mis-implants.com\\upload\\mflow\\2fca99ed-ba40-41f4-a2d5-9be743e68cfa.zip","OriginFileName":"cbct_test1.zip","DraftId":null,"PwsStatus":null,"PwsCaseGUID":null,"CreatedDate":null}]
        which contains the uploaded files objects, 
        now i need to add the array items to the store array which is orderData.Order.MediaFiles
        THE RETURENED RESULT WILL BE SENT TO THE FUNCTION onUploaded
    */
    async function uploadScan(file, onProgress) 
    {    
        const res = await uploadFileToApi(file, 'OrderFileUpload', onProgress)
        if (res?.ok === false) throw new Error('Upload failed') // so the bar shows the red error state
        console.log("new file uploaded:"+res);
        // the API returns an array of file objects (adjust if yours wraps it, e.g. { data: [...] })
        return Array.isArray(res) ? res : (res?.data ?? [])
    }
    function onUploaded(files) 
    {
        const order = orderData.value?.Order
        if (!order) return
        const list = (order.MediaFiles ??= [])
        for (const f of files) {
            // FileName is a unique GUID, so it protects against adding the same file twice
            if (!list.some((x) => x.FileName === f.FileName)) list.push(f)
        }
    }
    function ___onUploaded(result, file) {
        //alert("file loaded!");
        uploadedFiles.value.push(
            {
            id: result?.data?.id ?? file.name, // adjust to what your API returns
            name: file.name,
            size: file.size,
            })
    }
    function onUploadError(err, file) {
        console.error('Upload failed:', file.name, err) // or show a toast
    }

    //RETURN TRUE IF USER IS USA(226) OR ISRAEL (104)
    const canShow3dPartyOptions = computed(() => 
                        orderData.value?.Order?.User.Country === "226" ||
                        orderData.value?.Order?.User.Country === "104" 
                    )                    

    const order = computed(() => orderData.value?.Order?.Order)
    // PRO = id 0, FULL SERVICE = id 1 (matches proOptions)
    const selectedPlanID = computed({
        get() {
            const v = order.value?.IsProOrder
            if (v === null || v === undefined) return null // not chosen yet
            return v ? 0 : 1
        },
        set(id) {
            if (!order.value) return
            order.value.IsProOrder = Number(id) === 0
        },
    })    

    function getScanResultName(scanResultID)
    {
        var name = "Other...";
        switch (scanResultID)
        {
            case 0:     name = "No Threat Detected";    break;
            case 1:     name = "Infected";              break;
            case 255:   name = "In Progress";           break;
            case -1:   name = "In Progress";           break;
            case 2:     name = "Suspicious";            break;
            case 3:     name = "Failed";                break;
            case 8:     name = "Skipped Blacklisted";   break;
        }
        return name;
    }    
    function isFailedScan(scanResultID)
    {
        return scanResultID === 1 || scanResultID === 2 || scanResultID === 3 || scanResultID === 8;
    }    
    function getFileStatus(scanResultID)
    {
        //return 'success'
        //status        'success' | 'processing' | 'issue'   (default 'success')
        var name = "Other...";
        var status = "processing";
        switch (scanResultID)
        {
            case 0:     name = "No Threat Detected";  status="success";  break;
            case 1:     name = "Infected";             status="issue"; break;
            case 2:     name = "Suspicious";          status="issue";  break;
            case 3:     name = "Failed";               status="issue"; break;
            case 8:     name = "Skipped Blacklisted";   status="issue"; break;
        }
        return status;        
    }

    //icons
    import { Crown,CircleDot,Minus,Check, FileArchive,Network,CloudUpload, Stone} from 'lucide-vue-next'    

    //////////////////////////////////////////////////////////////////////////
    // VALIDATION
    //////////////////////////////////////////////////////////////////////////
    const showErrors = computed(() => orderStore.steps[2].showErrors)

    // const isStepValid = computed
    // (
    //     () => idCheck.value.valid
    // )
    // watch(isStepValid, (ok) => 
    //     { orderStore.steps[0].complete = ok }, 
    //     { immediate: true }
    // )

    //ERRORS LIST
    const isEmpty = (v) => {
        if (v === null || v === undefined) return true
        if (typeof v === 'string') {
            const s = v.trim()
            // blank or only spaces, or a numeric string like "-1" (an id sent as text)
            return s === '' || (/^-\d+(\.\d+)?$/.test(s) && Number(s) < 0)
        }
        if (typeof v === 'number') return Number.isNaN(v) || v < 0
        return false
    }
    
    const inner = computed(() => orderData.value?.Order?.Order)
    const problems = computed(() => 
    {
        const o = inner.value
        const out = []        
        if(selectedPlanID.value===0)
        {
            //PRO MODE
            if (isEmpty(o?.MSOFT_CASE_NO)) out.push('Enter MSOFT Case No.')
            if (!agree1.value) out.push('Agree to limitation of liability 1')
            if (!agree2.value) out.push('Agree to limitation of liability 2')
            
        }else
        {
            //FULL SERVICE MODE 
            //check if at least one section has info
            //stone models, files or 3rdParty(if visible)
            const missing_StoneModel = isEmpty(o?.MlabStoneModelTrackingNumber)
            const missing_3rdOption = canShow3dPartyOptions && isEmpty(o?.File3dTypeID)
            const missing_files = orderData?.Order?.MediaFiles.length == 0 ///<<<<< add more logic 1 file from each type

            // out.push('missing_StoneModel='+missing_StoneModel)
            // out.push('missing_3rdOption='+missing_3rdOption)
            // out.push('missing_files='+missing_files)

            if(missing_StoneModel && missing_3rdOption && missing_files)
            {
                out.push('Enter Stone model tracking number OR')
                if(canShow3dPartyOptions) out.push('Choose a 3RD Party option')
                //need to check if has at least 1 CBCT and 1 STL
                //need to check if has at least 1 CBCT and 1 STL
                //need to check if has at least 1 CBCT and 1 STL
                out.push('Upload scan files')
            }
       }
        return out
    })    

    // report to the store, so the wizard page and the progress bar can read it
    const isValid = computed(() => problems.value.length === 0)    
    const step = computed(() => orderStore.steps[2]) // this step's index
    watch(
        isValid,
        (ok) => {
            step.value.complete = ok
            if (ok) step.value.error = '' // clears the message as soon as everything is fixed
        },
        { immediate: true }
    )

</script>

<template>
    <div class="stepWarp">
        <div style="width: 60%;display: flex;gap: 20px;flex-direction: column;">
            <SectionCard>
                <template #icon><CircleDot :size="13"></CircleDot></template>
                <template #title>Select order option</template>
                <template #subtitle>Choose between planning autonomy (PRO) or complete end-to-end digital support (Full Service).</template>                            
                <PlanningPlan @update:modelValue="v => setPlanChange(v)">
                </PlanningPlan>
            </SectionCard>            
        </div>

        <ul v-if="showErrors && problems.length" class="errorSummary" style="width: 60%;">
            <li v-for="p in problems" :key="p">{{ p }}</li>
        </ul>        
        <!-- selectedPlanID={{ selectedPlanID }} <<<<<<<<<<<<<<<<<<< -->

        <div class="planSection" v-if="selectedPlanID==1">
            <SectionCard >
                <template #icon><Stone :size="13"></Stone></template>
                <template #title>Stone models</template>
                <template #subtitle>When sending non-digital materials to the MCENTER, please confirm that set surgery date takes into consideration shipping time.</template>
                <UxAutocomplete
                    label=""
                    v-model="order.MlabStoneModelTrackingNumber"
                    mode="text"
                    placeholder="Add stone model tracking number"
                    variant="filled"
                    size="md">   
                </UxAutocomplete>  
            </SectionCard>    
            
            <SectionCard v-if="canShow3dPartyOptions">
                <template #icon><Network :size="13"></Network></template>
                <template #title>3RD Party</template>
                <template #subtitle></template>
                <div class="card2cols">
                    <UxCheck
                        v-for="p in orderData.Options.File3RdPartyTypes"
                        type="radio" 
                        v-model="order.File3dTypeID"
                        :key="p.File3RdPartyID"
                        :value="p.File3RdPartyID"
                        :label="p.File3RdPartyType1"
                        />                        
                        <!-- 
                        {{ orderData.Order.User.Country }}
                         -->
                    <!-- File3dTypeID = {{ order.File3dTypeID }} -->
                    <!-- {{ orderData.Options.File3RdPartyTypes }} -->
                </div>
            </SectionCard>                 
            
            
            <SectionCard>
                <template #icon><CloudUpload :size="13"></CloudUpload></template>
                <template #title>Upload Files</template>
                <template #subtitle></template>

                <!-- UPLOADED FILES LIST -->
                <!-- {{ orderData.Order.MediaFiles }}                 -->

                    <!-- <div v-for="File in orderData.Order.MediaFiles" style="border: solid 1px #a7f3d0;padding: 20px;background-color: #f4fef9;border-radius: 20px;">                        
                        <Check :size="18" color="#a7f3d0"></Check>
                        <br>
                        id: {{ File.FileID }}<br/>
                        FileType: {{ File.FileType }} <br/>
                        PwsStatus: {{ File.PwsStatus }}<br/>
                        file = {{ File.OriginFileName }}<br/>
                        CreatedDate = {{ File.CreatedDate }}<br/>
                        Scan res = {{ File.FileScanResultTypeId }}
                    </div> -->

                <div style="display: flex;gap: 10px;flex-direction: column;">
                    <UxUploadBar
                        title = "Upload CBCT files .zip or .rar format"
                        hint = "Drop your files or click the upload button, Accepted formats: .ZIP .RAR"
                        accept=".zip,.rar"                    
                        :upload-fn="uploadScan"
                        @uploaded="onUploaded">
                        <template #icon><CloudUpload :size="18"></CloudUpload></template>
                    </UxUploadBar>
                    <UxUploadBar
                        title = "Upload Scan files in .stl format"
                        hint = "Drop your files or click the upload button, Accepted formats: .STL"
                        accept=".stl"                    
                        :upload-fn="uploadScan"
                        @uploaded="onUploaded">
                        <template #icon><CloudUpload :size="18"></CloudUpload></template>
                    </UxUploadBar>

                <!-- <UxUploadButton
                    accept=".stl" theme="hollow"
                    :uploadFn="uploadDigitalPlan"
                    @uploaded="handleUploaded"
                    @error="handleError">
                    Upload digital plan
                </UxUploadButton> -->


                <!-- files list //processing/success/issue -->    
                 <!-- status="issue"              -->
                 <!-- status="getFileStatus(File.FileScanResultTypeId)" -->
                <template v-if="orderData?.Order?.MediaFiles.length>0">
                    <UxUploadedFile
                        v-for="File in orderData.Order.MediaFiles"
                        :key="File.FileID"
                        :status="getFileStatus(File.FileScanResultTypeId)"
                        :name="File.OriginFileName"
                        :badge="getFileStatus(File.FileScanResultTypeId)"
                        :meta="['Uploaded:'+File.CreatedDate,
                            'IS FAILED:'+isFailedScan(File.FileScanResultTypeId),
                            'SCAN RES:'+File.FileScanResultTypeId+' NAME:'+getScanResultName(File.FileScanResultTypeId)]"
                        @view="openViewer(File.FileID)"
                        @delete="removeFile(File.FileName)"
                    />
                </template>
                </div>
            </SectionCard>
        </div>
        
        <div class="planSection" v-if="selectedPlanID==0">
            <!-- PRO (planMode=0) -->
            <SectionCard >
                <template #icon><CircleDot :size="13"></CircleDot></template>
                <template #title>PRO</template>
                <template #subtitle></template>
                <UxAutocomplete
                    label="Share your surgical plan via MSOFT with your MCENTER."
                    v-model="orderData.Order.Order.MSOFT_CASE_NO"
                    mode="text"
                    placeholder="MSOFT Case No."
                    variant="filled"
                    size="md">   
                </UxAutocomplete>     
                
                <h3>Limitation of liability</h3>
                <UxCheck
                    v-model="agree1"
                    bg-color="#f5f9fd"
                    mode="Content"
                    checked-bg-color="#f0f9ff"
                    border-color="#bae6fd"
                    :label="'I hereby confirm that consent has been obtained from the patient to share his/her personal data with MIS/Dentsply Sirona for the purpose if managing the order.'"
                />            
                <UxCheck
                    v-model="agree2"
                    bg-color="#f5f9fd"
                    mode="Content"
                    checked-bg-color="#f0f9ff"
                    border-color="#bae6fd"
                    :label="'I hereby request the design or manufacturing of an MGUIDE by MIS/Dentsply Sirona, in accordance with this pre-operative surgical plan as provided by me.'"
                />            

            </SectionCard>


        </div>
    </div>
</template>   

<style scoped>
    .stepWarp
    {
        width: 100%;
        display: flex;
        flex-direction: column;
        gap: 20px;
    }
    .stepWarp .stepLeft
    {
        display: flex;
        flex-direction: column;
        gap: 20px;
        flex: 1;
    }
    .stepWarp .stepRight
    {
        display: flex;
        flex-direction: column;
        gap: 20px;
        flex: 0.7;
    }
    .planSection
    {
        width: 60%;
        display: flex;
        gap: 20px;
        flex-direction: column;
    }
    .card2cols
    {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
    }       
</style>