import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';
import 'package:file_picker/file_picker.dart';
import 'package:flutter/foundation.dart';
import 'config.dart';

String get apiUrl => kIsWeb ? 'http://localhost:4000/api' : apiBaseUrl;

void main() => runApp(const GharNirmanApp());

class Api {
  static String? token;
  static Future<dynamic> request(String path,{String method='GET',Map<String,dynamic>? body}) async {
    final headers={'Content-Type':'application/json',if(token!=null)'Authorization':'Bearer $token'};
    final uri=Uri.parse('$apiUrl$path');
    late http.Response r;
    if(method=='POST') r=await http.post(uri,headers:headers,body:jsonEncode(body??{}));
    else if(method=='PATCH') r=await http.patch(uri,headers:headers,body:jsonEncode(body??{}));
    else r=await http.get(uri,headers:headers);
    final data=r.body.isEmpty?{}:jsonDecode(r.body);
    if(r.statusCode>=400) throw Exception(data['error']??'Request failed');
    return data;
  }
}

class GharNirmanApp extends StatelessWidget {
  const GharNirmanApp({super.key});
  @override Widget build(BuildContext context)=>MaterialApp(
    title:'GHAR NIRMAN',debugShowCheckedModeBanner:false,
    theme:ThemeData(colorScheme:ColorScheme.fromSeed(seedColor:const Color(0xFFE87524)),useMaterial3:true),
    home:const LoginPage());
}

class LoginPage extends StatefulWidget { const LoginPage({super.key}); @override State<LoginPage> createState()=>_LoginPageState(); }
class _LoginPageState extends State<LoginPage>{
 final name=TextEditingController(),phone=TextEditingController(),password=TextEditingController(),district=TextEditingController(text:'Saran');
 String role='HOMEOWNER';bool register=true,busy=false;
 Future<void> submit() async {
  setState(()=>busy=true);
  try{
   final data=await Api.request(register?'/auth/register':'/auth/login',method:'POST',body:{
    if(register)'name':name.text,'phone':phone.text,'password':password.text,
    if(register)'role':role,if(register)'district':district.text,'state':'Bihar'});
   Api.token=data['token'];final prefs=await SharedPreferences.getInstance();await prefs.setString('token',Api.token!);
   if(!mounted)return;Navigator.pushReplacement(context,MaterialPageRoute(builder:(_)=>DashboardPage(role:register?role:data['user']['role'])));
  }catch(e){if(mounted)ScaffoldMessenger.of(context).showSnackBar(SnackBar(content:Text('$e')));}
  finally{if(mounted)setState(()=>busy=false);}
 }
 @override Widget build(BuildContext context)=>Scaffold(body:Center(child:ConstrainedBox(constraints:const BoxConstraints(maxWidth:460),child:SingleChildScrollView(padding:const EdgeInsets.all(24),child:Column(crossAxisAlignment:CrossAxisAlignment.stretch,children:[
  const Icon(Icons.home_work_rounded,size:64,color:Color(0xFFE87524)),const SizedBox(height:12),
  const Text('GHAR NIRMAN',textAlign:TextAlign.center,style:TextStyle(fontSize:28,fontWeight:FontWeight.bold)),
  const Text('Design. Estimate. Build.',textAlign:TextAlign.center),
  const SizedBox(height:28),
  if(register) ...[TextField(controller:name,decoration:const InputDecoration(labelText:'Full name')),DropdownButtonFormField(value:role,decoration:const InputDecoration(labelText:'I am a'),items:const [DropdownMenuItem(value:'HOMEOWNER',child:Text('Homeowner')),DropdownMenuItem(value:'CONTRACTOR',child:Text('Contractor / Thekदार'))],onChanged:(v)=>setState(()=>role=v!)),TextField(controller:district,decoration:const InputDecoration(labelText:'District'))],
  TextField(controller:phone,keyboardType:TextInputType.phone,decoration:const InputDecoration(labelText:'Mobile number')),
  TextField(controller:password,obscureText:true,decoration:const InputDecoration(labelText:'Password (min 8 characters)')),
  const SizedBox(height:18),FilledButton(onPressed:busy?null:submit,child:Text(busy?'Please wait':register?'Create account':'Login')),
  TextButton(onPressed:()=>setState(()=>register=!register),child:Text(register?'Already registered? Login':'New here? Create account'))
 ])))));
}

class DashboardPage extends StatefulWidget { final String role; const DashboardPage({super.key,required this.role}); @override State<DashboardPage> createState()=>_DashboardPageState(); }
class _DashboardPageState extends State<DashboardPage>{
 List projects=[];bool loading=true;
 @override void initState(){super.initState();load();}
 Future<void> load()async{try{projects=await Api.request('/projects/mine');}catch(e){if(mounted)ScaffoldMessenger.of(context).showSnackBar(SnackBar(content:Text('$e')));}if(mounted)setState(()=>loading=false);}
 @override Widget build(BuildContext context)=>Scaffold(appBar:AppBar(title:const Text('GHAR NIRMAN'),actions:[IconButton(onPressed:load,icon:const Icon(Icons.refresh))]),floatingActionButton:widget.role=='HOMEOWNER'?FloatingActionButton.extended(onPressed:()=>Navigator.push(context,MaterialPageRoute(builder:(_)=>NewProjectPage(onCreated:load))),icon:const Icon(Icons.add),label:const Text('New project')):null,
 body:loading?const Center(child:CircularProgressIndicator()):RefreshIndicator(onRefresh:load,child:ListView(padding:const EdgeInsets.all(16),children:[
  Text(widget.role=='HOMEOWNER'?'Your construction projects':widget.role=='CONTRACTOR'?'Projects open for quotation':'Admin workspace',style:Theme.of(context).textTheme.titleLarge),
  const SizedBox(height:12),
  OutlinedButton.icon(onPressed:()=>Navigator.push(context,MaterialPageRoute(builder:(_)=>const MaterialsPage())),icon:const Icon(Icons.storefront),label:const Text('Material prices & nearby shops')),
  if(projects.isEmpty)const Card(child:Padding(padding:EdgeInsets.all(20),child:Text('No projects yet. Create a project or check back later.'))),
  ...projects.map((p)=>Card(child:ListTile(isThreeLine:true,title:Text(p['title']??'House project'),subtitle:Text('${p['district']} • ${p['builtUpAreaSqft']} sq.ft • ${p['status']}\\nEstimate: ₹${p['estimateMin']??0} – ₹${p['estimateMax']??0}'),trailing:const Icon(Icons.chevron_right),onTap:()=>Navigator.push(context,MaterialPageRoute(builder:(_)=>ProjectPage(project:p,role:widget.role)))))),
 ])));
}

class NewProjectPage extends StatefulWidget{final VoidCallback onCreated;const NewProjectPage({super.key,required this.onCreated});@override State<NewProjectPage> createState()=>_NewProjectPageState();}
class _NewProjectPageState extends State<NewProjectPage>{
 final title=TextEditingController(text:'My Dream Home'),address=TextEditingController(),district=TextEditingController(text:'Saran'),plot=TextEditingController(text:'1200'),area=TextEditingController(text:'1000'),floors=TextEditingController(text:'1'),notes=TextEditingController();
 String tier='STANDARD'; String? designUrl; bool busy=false;
 Future<void> upload() async {
  final f=await FilePicker.platform.pickFiles(type:FileType.custom,withData:true,allowedExtensions:['pdf','png','jpg','jpeg','webp','dwg']);
  if(f==null || f.files.single.bytes==null)return;
  try {
    final req=http.MultipartRequest('POST',Uri.parse('$apiUrl/projects/design-upload'));
    req.headers['Authorization']='Bearer ${Api.token}';
    req.files.add(http.MultipartFile.fromBytes('design',f.files.single.bytes!,filename:f.files.single.name));
    final streamed=await req.send(); final body=await streamed.stream.bytesToString();
    if(streamed.statusCode>=400) throw Exception(body);
    designUrl=jsonDecode(body)['url'];
    if(mounted)ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content:Text('Design uploaded successfully')));
  } catch(e) { if(mounted)ScaffoldMessenger.of(context).showSnackBar(SnackBar(content:Text('$e'))); }
}
 Future<void> create()async{setState(()=>busy=true);try{
  final result=await Api.request('/projects',method:'POST',body:{'title':title.text,'address':address.text,'district':district.text,'plotAreaSqft':double.parse(plot.text),'builtUpAreaSqft':double.parse(area.text),'floors':int.parse(floors.text),'finishTier':tier,'notes':notes.text,'designFileUrl':designUrl});
  if(!mounted)return;showDialog(context:context,builder:(_)=>AlertDialog(title:const Text('Indicative estimate'),content:Text('₹${result['estimate']['total']['low']} – ₹${result['estimate']['total']['high']}\\n\\n${result['estimate']['disclaimer']}'),actions:[TextButton(onPressed:()=>Navigator.pop(context),child:const Text('OK'))]));
  widget.onCreated();Navigator.pop(context);
 }catch(e){ScaffoldMessenger.of(context).showSnackBar(SnackBar(content:Text('$e')));}finally{if(mounted)setState(()=>busy=false);}}
 Widget field(TextEditingController c,String label,{TextInputType type=TextInputType.text})=>TextField(controller:c,keyboardType:type,decoration:InputDecoration(labelText:label));
 @override Widget build(BuildContext context)=>Scaffold(appBar:AppBar(title:const Text('Create house project')),body:ListView(padding:const EdgeInsets.all(16),children:[
 field(title,'Project name'),field(address,'Site address'),field(district,'District'),field(plot,'Plot area (sq.ft)',type:TextInputType.number),field(area,'Total built-up area (sq.ft)',type:TextInputType.number),field(floors,'Number of floors',type:TextInputType.number),
 DropdownButtonFormField(value:tier,decoration:const InputDecoration(labelText:'Finishing quality'),items:const [DropdownMenuItem(value:'ECONOMY',child:Text('Economy')),DropdownMenuItem(value:'STANDARD',child:Text('Standard')),DropdownMenuItem(value:'PREMIUM',child:Text('Premium'))],onChanged:(v)=>setState(()=>tier=v!)),
 field(notes,'Additional requirements'),const SizedBox(height:12),OutlinedButton.icon(onPressed:upload,icon:const Icon(Icons.upload_file),label:const Text('Upload house design (PDF / image / DWG)')),
 const SizedBox(height:16),FilledButton(onPressed:busy?null:create,child:Text(busy?'Creating...':'Create project & calculate estimate'))
 ]));
}

class ProjectPage extends StatelessWidget{final Map project;final String role;const ProjectPage({super.key,required this.project,required this.role});
 @override Widget build(BuildContext context){final milestones=(project['milestones'] as List? ?? []);
 return Scaffold(appBar:AppBar(title:Text(project['title']??'Project')),body:ListView(padding:const EdgeInsets.all(16),children:[
  Text('${project['district']} • ${project['builtUpAreaSqft']} sq.ft',style:Theme.of(context).textTheme.titleMedium),
  Text('Status: ${project['status']}'),Text('Estimate: ₹${project['estimateMin']??0} – ₹${project['estimateMax']??0}'),
  const Divider(),Text('Construction milestones',style:Theme.of(context).textTheme.titleLarge),
  ...milestones.map((m)=>ListTile(leading:CircularProgressIndicator(value:(m['progress']??0)/100),title:Text(m['title']),subtitle:Text('${m['progress']??0}% complete'))),
  const Divider(),Text('Contractor quotations',style:Theme.of(context).textTheme.titleLarge),
  ...(project['quotes'] as List? ?? []).map((q)=>Card(child:ListTile(title:Text('₹${q['totalAmount']}'),subtitle:Text('Status: ${q['status']}'),trailing:Text(q['contractor']?['name']??'Contractor')))),
  if(role=='CONTRACTOR')const Padding(padding:EdgeInsets.all(12),child:Text('Quotation submission API: POST /api/quotes. Contractor quotation form is the next UI module to connect.'))
 ]));}
}


class MaterialsPage extends StatefulWidget {
 const MaterialsPage({super.key});
 @override State<MaterialsPage> createState()=>_MaterialsPageState();
}
class _MaterialsPageState extends State<MaterialsPage>{
 List materials=[];List suppliers=[];bool busy=true;String district='Saran';
 @override void initState(){super.initState();load();}
 Future<void> load()async{
  setState(()=>busy=true);
  try{
   final a=await Api.request('/materials');
   final b=await Api.request('/materials/suppliers/nearby?district=${Uri.encodeComponent(district)}');
   materials=a;suppliers=b;
  }catch(e){if(mounted)ScaffoldMessenger.of(context).showSnackBar(SnackBar(content:Text('$e')));}
  if(mounted)setState(()=>busy=false);
 }
 @override Widget build(BuildContext context)=>Scaffold(
  appBar:AppBar(title:const Text('Materials & local shops'),actions:[IconButton(onPressed:load,icon:const Icon(Icons.refresh))]),
  body:busy?const Center(child:CircularProgressIndicator()):RefreshIndicator(onRefresh:load,child:ListView(padding:const EdgeInsets.all(16),children:[
   Text('Construction material catalogue',style:Theme.of(context).textTheme.titleLarge),
   const Text('Prices are submitted by listed suppliers. Confirm stock, GST and delivery before ordering.'),
   const SizedBox(height:10),
   if(materials.isEmpty)const Card(child:Padding(padding:EdgeInsets.all(14),child:Text('Catalogue is ready for admin setup. No material records have been published yet.'))),
   ...materials.map((m){
    final prices=(m['prices'] as List? ?? []);
    return Card(child:ExpansionTile(title:Text(m['name']),subtitle:Text('${m['category']} • Unit: ${m['unit']}'),children:[
     if(prices.isEmpty)const ListTile(title:Text('No verified supplier rate yet')),
     ...prices.map((p)=>ListTile(title:Text('₹${p['price']} / ${m['unit']}'),subtitle:Text('${p['supplier']?['shopName']??'Supplier'} • ${p['supplier']?['district']??''}\\nUpdated: ${p['updatedAt']??'Not available'}'),isThreeLine:true))
    ]));
   }),
   const Divider(),Text('Nearby listed shops — $district',style:Theme.of(context).textTheme.titleLarge),
   if(suppliers.isEmpty)const Card(child:Padding(padding:EdgeInsets.all(14),child:Text('No supplier shops have been onboarded in this district yet.'))),
   ...suppliers.map((s)=>Card(child:ListTile(leading:const Icon(Icons.store),title:Text(s['shopName']),subtitle:Text('${s['address']}\\n${s['district']}, ${s['state']} • ${s['phone']}'),isThreeLine:true,trailing:IconButton(icon:const Icon(Icons.call),onPressed:()=>ScaffoldMessenger.of(context).showSnackBar(SnackBar(content:Text('Call ${s['phone']} from your device')))))))
  ])));
}
