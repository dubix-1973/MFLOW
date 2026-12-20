<script setup>

import { computed, onMounted ,ref ,watch } from 'vue'
import { useOrdersStore } from '@/stores/orders'
import { useAuthStore } from '@/stores/auth'
import { 
        LayoutGrid,List,
        Scan,
        Download,
        Hourglass,
        Package,
        FileText,
        Check,
        FileUp,
        Trash2,TriangleAlert, RefreshCcw, Archive, CircleDot } from 'lucide-vue-next'

import DataTable from '@/components/DataTable.vue'
import UxButton from '../../components/UxButton.vue'
import UxUploadButton from '../../components/UxUploadButton.vue'
import Orders from '../Orders.vue'

const store = useOrdersStore()
const auth = useAuthStore()

const viewMode = ref("list")//gallery
const orderFilesData = ref(null)
const props = defineProps({
  itemId: { type: [String, Number, null], default: null }
})

const uploadProgress = ref(0)


watch(
  () => props.itemId,
  (newVal, oldVal) => {
    if (newVal) loadItemData(newVal)
  },
  { immediate: true } // also runs once on mount, in case the prop already has a value
)

////////////////////////////////////////////////////
// CREATE PDF
////////////////////////////////////////////////////
async function createPdf()
{
    var index = orderFiles.value.findIndex(o => o.FileType === 4);
    if(index>-1){
        alert("pdf already exists");
        return false;
    }
    //show progress indicator
    var res = await store.loadOrderData(props.itemId,"xCreateOrderPdf");
    reloadList();
}
function reloadList()
{
    loadItemData(props.itemId);
}
async function loadItemData(id)
{
    orderFilesData.value = [];
    orderFilesData.value = await store.loadOrderData(id,"xMflowOrder");
}
const hasFiles = computed(() => 
{
  return Array.isArray(orderFilesData.value?.Order?.MediaFiles) 
    && orderFilesData.value.Order.MediaFiles.length > 0
})
const orderFiles = computed(() => 
{
  return orderFilesData.value.Order.MediaFiles;
})

const columns = [
  { key: 'OrderId', label: 'Order' ,maxWidth: '60px' },
  { key: 'FileID',  label: 'File ID' ,maxWidth: '50px' },
  { key: 'FileType',    label: 'Type' ,maxWidth: '40px' },
  { key: 'OriginFileName',  label: 'File Name' ,maxWidth: '120px' , fontWeight:'bold' },
  { key: 'FileScanResultTypeId', label: 'Scan Result'   ,maxWidth: '60px'},
  { key: 'PwsStatus',   label: 'Pws Status' ,maxWidth: '60px' },
  { key: 'Download', label: 'Download' ,maxWidth: '60px', align:'center' },
  { key: 'Remove', label: 'Remove'   ,maxWidth: '60px', align:'center' }
]

function getFileTypeName(fileTypeID)
{
    let name = '';
    switch(fileTypeID)
    {
        case 1:name = "Dicom";break
        case 2:name = "STL";break
        case 3:name = "JPG";break
        case 4:name = "PDF";break
        case 5:name = "ZIP";break
        case 6:name = "RAR";break
        case 7:name = "Zip7";break
        case 8:name = "None";break
        case 9:name = "Surgical Plan";break
        case 10:name = "Core File";break
    }
    return name;
}

function getFileStatColorCss(scanResultID)
{
    var statColor="--uxError";
    if(scanResultID==0){
        statColor="--uxOkGreeen";//
    }
    else if(scanResultID==255){
        statColor="--uxBlueBg";//
    }
    return "color:var("+statColor+");" ;
}

function getScanResultName(scanResultID)
{
    var name = "Other...";
    switch (scanResultID)
    {
        case 0:     name = "No Threat Detected";    break;
        case 1:     name = "Infected";              break;
        case 255:   name = "In Progress";           break;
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
function getPwsStatusName(pwsStatusID)
{
    var name = "";
    switch (pwsStatusID)
    {
        case 1: name = "Pending";break;
        case 2: name = "Uploaded";break;
    }
    return name;
}
function userCanDownloadFiles()
{
    return auth.userCanDownloadFiles();
}
async function removeFile(fileID)
{
    if (confirm("Do you want to remove this file from the order ?")==false) {
        return false;
    } 
    //remove temp to avoid deleting mistakes     
    await store.deleteFileFromOrder(fileID);
    reloadList();
}
function getDownloadFileLink(fileID)
{
    store.downloadOrderFile(fileID);
}

// function uploadOrderFile(file, onProgress)
// {
//     alert("uploadOrderFile ****");
// }


//////////////////////////////////////////////////
//////////////////////////////////////////////////
//////////////////////////////////////////////////
function handleUploaded(result) 
{
  console.log('Digital plan uploaded', result)
  uploadProgress.value = 0
  reloadList()
}
function handleError(err) {
  console.error('Digital plan upload failed', err)
  uploadProgress.value = 0
}
async function uploadDigitalPlan(file,onProgress) 
{
    //xUploadOrderFile / xUploadSurgicalPlan / xUploadCoreFile
    return await uploadFileToApi(file,'xUploadOrderFile',onProgress)
}
async function uploadSurgicallPlan(file,onProgress) {
    return await uploadFileToApi(file,'xUploadSurgicalPlan',onProgress)
}
async function uploadCoreFile(file,onProgress) {
    return await uploadFileToApi(file,'xUploadCoreFile',onProgress)
}

async function uploadFileToApi(file,apiController,onProgress) 
{
    //API CONTROLLERS:
    //xUploadOrderFile:     ANY DIGITAL UPLOAD
    //xUploadSurgicalPlan:  SURGICAL PLAN
    //xUploadCoreFile:      CORE FILE

    //define your OWN callback here, right in the container,
    // that updates the container's local ref
    const handleProgress = (pct) => {
        uploadProgress.value = pct  // container's own tracking
        onProgress?.(pct)

        //onprogress(pct)             // still forward to the button so it updates its % text too
        console.log('>>> Upload progress in container:', pct)
        
    }
    // pass YOUR callback down into the store action
    // (instead of, or in addition to, the button's own onProgress)
    return await store.uploadOrderFile(props.itemId,apiController, file, handleProgress)
}
</script>

        <!-- <div class="order-fileupload-progress">
            <div class="ofp-progbar">
                <div class="ofp-fill"></div>
            </div>
        </div> -->

        <!-- Order files: {{ itemId }} <br/>
        hasFiles= {{ hasFiles }}<br/> -->

<template>
    <div class="order-tab-content" style="position: relative;height: 100%;">        
        
        <div class="contentsLayout">

            <div class="topOptoptions">
                <div class="viewOpt">
                    <div :class="['opt', viewMode == 'list' ? 'active':'']" @click="viewMode='list'">
                        <List :size="16" :strokeWidth="2"></List>
                    </div>                
                    <div :class="['opt', viewMode == 'gallery' ? 'active':'']" @click="viewMode='gallery'">
                        <LayoutGrid :size="16" :strokeWidth="2" ></LayoutGrid>
                    </div>
                </div>
            </div>


            <div v-if="hasFiles && viewMode=='gallery'" class="filesSection">
                <div class="filesGrid">
                    <div class="filBox" v-for="fileItem in orderFiles" :key="fileItem.FileID">
                        <div class="fileThumb">
                            <Package :size="50" :strokeWidth="1" v-if="fileItem.FileType===5"></Package>
                            <FileText :size="50" :strokeWidth="1" v-if="fileItem.FileType===4"></FileText>
                            <Scan :size="50" :strokeWidth="1" v-if="fileItem.FileType===2"></Scan>
                        </div>
                        <div class="fileBoxInfo">
                            <div>
                                <b>ID:</b>{{ fileItem.FileID }}<br/>
                                {{ fileItem.OriginFileName }}<br/>
                                <span :style="getFileStatColorCss(fileItem.FileScanResultTypeId)">
                                    {{ getScanResultName(fileItem.FileScanResultTypeId) }}</span>
                                <!-- <br/>{{ getFileStatColor(fileItem.FileScanResultTypeId) }} -->
                             </div>
                             <div v-if="auth.userCanDownloadFiles" @click="getDownloadFileLink(fileItem.FileID)" title="Download File">
                                <Download :strokeWidth="1.5" :size="16"></Download>
                             </div>                             
                        </div>
                    </div>
                </div>
            </div>

            <div v-if="hasFiles && viewMode=='list'" class="filesSection">
                <DataTable
                    :columns="columns"
                    :rows="orderFiles"
                    :selectable="false"
                    row-key="FileID">
                    <template #cell-FileType="{ row }">
                        {{ getFileTypeName(row.FileType) }}
                    </template>  
                    <template #cell-FileScanResultTypeId="{ row }">
                        <div style="display: flex;gap:12px">
                            <div style="display: flex;align-items: center;">
                                <TriangleAlert :size="14" color="red" v-if="isFailedScan(row.FileScanResultTypeId)"></TriangleAlert>
                                <Check :size="14" color="#3eb095" v-if="row.FileScanResultTypeId == 0"></Check>
                                <Hourglass :size="14" color="#1f87ce" v-if="row.FileScanResultTypeId == 255"></Hourglass>
                            </div>
                            <span>{{ getScanResultName(row.FileScanResultTypeId) }}</span>
                        </div>
                    </template>  
                    <template #cell-PwsStatus="{ row }">
                        {{ getPwsStatusName(row.PwsStatus) }}
                    </template>        
                    <template #cell-Download="{ row }">
                        <div v-if="auth.userCanDownloadFiles" @click="getDownloadFileLink(row.FileID)" title="Download File">
                            <Download :strokeWidth="1.5" :size="16"></Download>
                        </div>
                    </template>          
                    <template #cell-Remove="{ row }">
                        <div v-if="auth.userCanDeleteFiles" @click="removeFile(row.FileID)" title="Delete File" >
                            <Trash2 :strokeWidth="1.5" :size="16"></Trash2>
                        </div>
                    </template>                      
                </DataTable>            
            </div>

            <div class="datatable-footer-controls" style="flex:none;">




                <!-- <p v-if="uploadProgress > 0">Uploading: {{ uploadProgress }}%</p> -->
                <UxUploadButton
                    accept=".stl" theme="hollow"
                    :uploadFn="uploadDigitalPlan"
                    @uploaded="handleUploaded"
                    @error="handleError">
                    <template #icon><FileUp :size="16"  /></template> Upload digital plan
                </UxUploadButton>
                <UxUploadButton
                    accept="" theme="hollow"
                    :uploadFn="uploadSurgicallPlan"
                    @uploaded="handleUploaded"
                    @error="handleError">
                    <template #icon><FileUp :size="16"  /></template> Upload surgical plan
                </UxUploadButton>
                <UxUploadButton
                    accept="" theme="hollow"
                    :uploadFn="uploadCoreFile"
                    @uploaded="handleUploaded"
                    @error="handleError">
                    <template #icon><FileUp :size="16"  /></template> Upload core file
                </UxUploadButton>
                <UxButton @click="reloadList()" theme="navy">
                    <template #icon><RefreshCcw :size="16"  /></template>
                    Reload
                </UxButton>
            </div>                     
        </div>


  
    </div>
</template>

<style scoped>
    .topOptoptions{
        clear: both;
        width: 100%;
        padding-bottom: 10px;
        display: flex;
        flex: none;
    }
    .filesSection
    {
        flex: 1 0 200px; 
    }
    .viewOpt{
        margin-left: auto;
        display: flex;
        gap: 8px;
        clear: both;
    }
    .viewOpt .opt
    {
        display: flex;
        padding: 3px;
        border: solid 1px #ccc;
        cursor: pointer;
        color:#202020;
    }
    .viewOpt .opt.active
    {
        color:var(--blueMain);
    }    
    .viewOpt .opt svg
    {
        opacity: 0.4;
    }    
    .viewOpt .opt.active svg
    {
        opacity: 0.9;
    }

    .contentsLayout
    {
        display: flex;
        flex-direction: column;
        min-height: 100%;
    }

    .order-fileupload-progress
    {
        z-index: 1000;
        position: absolute;
        top: 0px;left: 0px;
        width: 100%;height: 100%;
        display: flex;
        align-items: center;
        align-content: center;
        background-color: rgba(255,255,255,0.8);
    }
    .ofp-progbar
    {
        margin: auto;
        width: 300px;
        border-radius: 3px;
        height: 3px;
        background-color: rgb(190, 189, 189);
        display: block;
    }
    .ofp-progbar .ofp-fill
    {
        height: 3px;
        background-color:var(--uxBlueNavyBg);
        display: block;
        width: var(--prog);
        transition: all ease 0.3s;
    }

    .filesGrid {
        display: grid;
        grid-template-columns: 1fr 1fr 1fr 1fr;
        height: auto;
        gap: 10px;
    }
    .filesGrid .filBox
    {
        width: 100%;
        
    }
    .filesGrid .filBox .fileThumb
    {
        color: #202020;
        height: 200px;
        border-radius: 10px;
        background-color: #e9e9e9;
        display: flex;
        align-items: center;
    }
    .filesGrid .filBox .fileThumb *
    {
        margin: auto;
    }
    .fileBoxInfo
    {
        padding-top: 5px;
        font-size: 11px;
        color:#202020;
        display: flex;
        flex-direction: row;
    }
    .fileBoxInfo > div:nth-child(1){
        flex: 1;
    }
    .fileBoxInfo > div:nth-child(2){
        cursor: pointer;
        padding: 10px 10px 0px 0px;
    }

</style>