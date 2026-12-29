import { defineStore }                    from 'pinia'
import { seededRandom, pick }             from './mockUtils'
import { requestApi ,requestApiFile }     from './api'
import { getNiceScale,getDateAxisPoints } from '@/utils/chartScale'
import { useAuthStore }                   from './auth'
const auth = useAuthStore()

//import tempStatusCardsData from '@/data/order_status_cards2.json'

///temporary data sets (will be replaced with real api calls)
import rawData from '@/data/order_status_cards2.json?raw' //STATUS CARDS

import rawStatsData from '@/data/gr_full.json?raw'
import { AlertCircle } from 'lucide-vue-next'
//import rawDatesData from '@/data/orders_mcenters_365_dates.json?raw'

/*
    //READ FROM DB ROLLUP TABLE
    //query.UiSection = StatsUiSection.ListOfSegments;
    //query.StatMetricId = (int)Stats.MetricType.Orders;
    //query.StatSegmentId = (int)Stats.SegmentType.Country;
    //query.TimePeriod = Stats.TimePeriod.SpecificYear;
    //query.Year = 2025;
*/


  //  public enum StatsUiSection
  //  {
  //      ListOfSegments = 1,     ///used to display groups in list
  //      ListOfDates = 2,          ///used for the chart data
  //      StatusCards = 3           //use for cards of orders status boxes
  //  }

const DEF_STATS_PARAMS = 
{
  UiSection: 1, 
  StatMetricId : 1,   //1 ORDERS //2 USERS
  StatSegmentId : 1,  //1 MCENTER //2 Country
  TimePeriod: 2,      //1=30days/2=90days/3=last 35/5=all time/4= specific year
  Year:2026
}


export const useStatsStore = defineStore('stats', {
  state: () => ({
    statsRequestPayload: { ...DEF_STATS_PARAMS },
    statusCardsData:[],
    cardsList:[],
    loading: false,
    loadedStatsData:[],
    graphLinesMaxVal:0,
    graphLinesValues:[],
    graphDatesLinePoints:[],

    loadingSegments:false,
    loadedApiStats:{}
  }),

  getters: {
    //isLoaded: (state) => state.storeCountries !== null,
  },
  actions: 
  {
    async loadTempStats()
    {
      this.loadedStatsData = JSON.parse(rawStatsData);

      //AFTER API DATA FOR THE GRAPH WAS LOADED:
      //PREPARE VALUES TO CONSTRUCT THE GRAPH CHART

      // const dateSegments = this.loadedStatsData.Graphs[0];
      // const values = dateSegments.StatRecords.map(d => d.RecordCount)
      // const scale = getNiceScale(values, 5)      
      // this.graphLinesMaxVal = scale.max;
      // this.graphLinesValues = scale.ticks;
      // const maxValue = scale.max;
      // this.graphDatesLinePoints = getDateAxisPoints(dateSegments.StatRecords, { maxValue })
      //console.log("points===="+this.graphDatesLinePoints);
      //console.log("graphLinesMaxVal===="+scale.max);
      //console.log("scale.max==="+scale.max)   // e.g. 300 — use as your top line's value
      //console.log("scale.ticks==="+scale.ticks) // e.g. [0, 60, 120, 180, 240, 300] — one per gridline

    },



    async loadStatusCards() 
    {      
      var uid = auth.user.data.userID;//user id

      this.statusCardsData = JSON.parse(rawData);////this.tempStatusCardsData;      
      const allowedStatusIds = [1,12,2,3,4,22,5] // whichever IDs you want      
      const filteredCards = this.statusCardsData.StatusCards.filter(card =>
        allowedStatusIds.includes(card.StatusID)
      )
      this.cardsList = filteredCards;
      return 

      // this.loading = true
      // try {
      //   var url = "/admin2/data/order_status_cards.json";

      //   const { data, ok } = await requestApiFile(url)

      //   //const { data, ok } = await requestApi('data_test/order_status_cards.json', null, 'GET')
        
      //   if (!ok) {throw new Error('Failed to load')}
      //   const list = Array.isArray(data.StatusCards) ? data.StatusCards : []        
      //   this.statusCards = list
      // } catch (error) {
      //   console.error('Failed to load', error)
      //   this.statusCards = []
      // } finally {
      //   this.loading = false
      // }
    },
    

    ////////////////////////////////////////////////////////////////////////////////
    ////////////////////////////////////////////////////////////////////////////////
    ////////////////////////////////////////////////////////////////////////////////
    async loadUserCardsStats()
    {
      var payload = 
      {
        UiSection: 3, 
        UserID:-1, //-1 will return all results 
        StatMetricId : 1,   //1 ORDERS //2 USERS
        StatSegmentId : 1,  //1 MCENTER //2 Country
        TimePeriod: 5,      //1=30days/2=90days/3=last 35/5=all time/4= specific year
        Year:2026
      }
      try 
      {
        const { data, ok } = await requestApi('api/stats', payload, 'POST')///<<<<< ON SERVER CHECK mid and token
        if (!ok) {throw new Error('Failed to load')}
        this.statusCardsData = data.Segments.StatRecords;                
        console.log("[loadUserCardsStats] => "+this.statusCardsData);
      }
      catch(ERR){
        //alert(ERR)
      }
      finally{}
    },

    async loadStatsDataFromApi(UiSectionType)
    {
      var payload = {...this.statsRequestPayload};
      // {
      //   UiSection: UiSectionType, //1:segments list/2:dates/3:cards
      //   StatMetricId : 1,   //1 ORDERS //2 USERS
      //   StatSegmentId : 1,  //1 MCENTER //2 Country
      //   TimePeriod: 3,      //1=30days/2=90days/3=last 35/5=all time/4= specific year
      //   Year:2026
      // }

      if(payload.TimePeriod>2000)
      {
        payload.Year = payload.TimePeriod;
        payload.TimePeriod = 4;
      }

      this.loadingSegments = true
      try 
      {
        const { data, ok } = await requestApi('api/stats', payload, 'POST')
        if (!ok) {throw new Error('Failed to load')}
        ///const list = Array.isArray(data) ? data : []        
        this.loadedApiStats = data;
        console.log("+++++"+this.loadedApiStats);
        ////alert("this.Segments="+this.loadedApiStats.Segments.length);

        ////Convert loaded data to axis points
        const dateSegments = this.loadedApiStats.AllGraph;
        const values = dateSegments.StatRecords.map(d => d.RecordCount)
        const scale = getNiceScale(values, 5)      
        this.graphLinesMaxVal = scale.max;
        this.graphLinesValues = scale.ticks;
        const maxValue = scale.max;
        this.graphDatesLinePoints = getDateAxisPoints(dateSegments.StatRecords, { maxValue })
        //alert(this.graphDatesLinePoints[0].label)

      } 
      catch (error) 
      {
        console.error('Failed to load', error)
        this.loadedSegementsStats = []
      } 
      finally 
      {
        this.loadingSegments = false
      }
    },
    async loadStats() 
    {
      this.loading = true
      try {
        const { data, ok } = await requestApi('mflow/xMflowMcenters', null, 'GET')
        if (!ok) {
          throw new Error('Failed to load')
        }
        const list = Array.isArray(data) ? data : []        
      } catch (error) {
        console.error('Failed to load', error)
        this.items = []
      } finally {
        this.loading = false
      }
    },

  },
})

/*
    public StatResponse Post([FromBody] StatsQueryParams qParams)
    {
        StatsApi statsApi = new StatsApi();

        //READ FROM DB ROLLUP TABLE
        //var query = new StatsQueryParams();
        //query.UiSection = StatsUiSection.ListOfSegments;
        //query.StatMetricId = (int)Stats.MetricType.Orders;
        //query.StatSegmentId = (int)Stats.SegmentType.Country;
        //query.TimePeriod = Stats.TimePeriod.SpecificYear;
        //query.Year = 2025;

        //status cards:
        //StatsApi statsApi = new StatsApi();
        //var statusCards = statsApi.GetOrderStatusCountsAsync().GetAwaiter().GetResult();

        //the response data:
        var response = statsApi.GetStatRecordsAsync(qParams).GetAwaiter().GetResult();
        return response;
    }

   public enum StatsUiSection
   {
       ListOfSegments = 1,     ///used to display groups in list
       ListOfDates = 2,          ///used for the chart data
       StatusCards = 3           //use for cards of orders status boxes
   }

   public enum DateGrouping
   {
       Day,
       Month
   }

   public enum TimePeriod
   {
       Last30Days = 1,
       Last90Days = 2,
       Last365Days = 3,
       SpecificYear = 4,
       AllTime = 5
   }


   public enum MetricType
   {
       Orders = 1,
       Users = 2,
       Implants = 3,
       Teeth = 4
   }

   public enum SegmentType
   {
       MCenter = 1,    //SegmentValue = use mcenter_id for each segment (taken from the order)
       Country = 2,    //SegmentValue = use country_id ...
       Product = 3,    //use Implant (1) and in the SegmentValue use the implant brands (seven,lynx,etc...)
       ToothNo = 4
   }

   public enum SegmentProductType
   {
       Implant = 1
   }

  "   at System.Linq.Enumerable.First[TSource](IEnumerable`1 source)\r\n  
   at Stats.StatsApi.GetSegmentName(Int32 SegmentTypeId, Int32 SegmentVal)
    in C:\\wwwroot\\MFLOW_API\\Dentsply.DIS.CaseService.Client\\mflow\\Api\\Stats\\StatsApi.cs:line 259\r\n 
      at Stats.StatsApi.FillSegmentNames(List`1 records, Int32 segmentTypeId) in 
      C:\\wwwroot\\MFLOW_API\\Dentsply.DIS.CaseService.Client\\mflow\\Api\\Stats\\StatsApi.cs:line 239\r\n 
        at Stats.StatsApi.<GetStatRecordsAsync>d__6.MoveNext() in C:\\wwwroot\\MFLOW_API\\Dentsply.DIS.CaseService.Client\\mflow\\Api\\Stats\\StatsApi.cs:line 183\r\n--- End of stack trace from previous location where exception was thrown ---\r\n   at System.Runtime.ExceptionServices.ExceptionDispatchInfo.Throw()\r\n   at System.Runtime.CompilerServices.TaskAwaiter.HandleNonSuccessAndDebuggerNotification(Task task)\r\n   at mflow.Api.statsController.Post(StatsQueryParams qParams) in C:\\wwwroot\\MFLOW_API\\Dentsply.DIS.CaseService.Client\\mflow\\Api\\statsController.cs:line 46\r\n   at lambda_method(Closure , Object , Object[] )\r\n   at System.Web.Http.Controllers.ReflectedHttpActionDescriptor.ActionExecutor.<>c__DisplayClass6_2.<GetExecutor>b__2(Object instance, Object[] methodParameters)\r\n   at System.Web.Http.Controllers.ReflectedHttpActionDescriptor.ExecuteAsync(HttpControllerContext controllerContext, IDictionary`2 arguments, CancellationToken cancellationToken)\r\n--- End of stack trace from previous location where exception was thrown ---\r\n   at System.Runtime.ExceptionServices.ExceptionDispatchInfo.Throw()\r\n   at System.Runtime.CompilerServices.TaskAwaiter.HandleNonSuccessAndDebuggerNotification(Task task)\r\n   at System.Web.Http.Controllers.ApiControllerActionInvoker.<InvokeActionAsyncCore>d__1.MoveNext()\r\n--- End of stack trace from previous location where exception was thrown ---\r\n   at System.Runtime.ExceptionServices.ExceptionDispatchInfo.Throw()\r\n   at System.Runtime.CompilerServices.TaskAwaiter.HandleNonSuccessAndDebuggerNotification(Task task)\r\n   at System.Web.Http.Controllers.ActionFilterResult.<ExecuteAsync>d__5.MoveNext()\r\n--- End of stack trace from previous location where exception was thrown ---\r\n   at System.Runtime.ExceptionServices.ExceptionDispatchInfo.Throw()\r\n   at System.Runtime.CompilerServices.TaskAwaiter.HandleNonSuccessAndDebuggerNotification(Task task)\r\n   at System.Web.Http.Dispatcher.HttpControllerDispatcher.<SendAsync>d__15.MoveNext()"

*/