const cl = console.log;
const title = document.getElementById('title')
const blog = document.getElementById('blog')
const inputform = document.getElementById('inputform')
const addblog = document.getElementById('addblog')
const updateblog = document.getElementById('updateblog')
const spinner = document.getElementById('spinner')


let base_url = `https://server-ebzy.onrender.com`

let blogArr=[]
function snackbar(msg,icon){
    swal.fire({
        title  :msg,
        icon : icon,
        timer : 3000
    })
}


function getconfirmation(msg){
    return Swal.fire({
    title: msg,
    text: "You won't be able to revert this!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "Yes, delete it!"
    })
}

async function fetchblog(){
   try{
        let post_url = `${base_url}/blogs`

        let res = await fetch(post_url,{
            method : "GET",
            body : null,
            headers :{
                "Content-Type" : "Application/json",
                Auth  :"Token"
            }
             
        })

        if(res.ok){
            let res1 = await res.json()
            cl(res1)
            blogArr = res1.data
            createcards(blogArr)
        }
   }
   catch(err){
    snackbar(err,'error')
   }
}

fetchblog()

function createcards(arr){
    let result = ``
    arr.forEach(ele => {
        result +=` <div class="col-md-4 my-4" id=${ele.id}>
                    <div class="card h-100">
                        <div class="card-header">
                            <h2>${ele.title}</h2>
                        </div>
                        <div class="card-body">
                            <p>${ele.blog}</p>
                        </div>
                        <div class="card-footer d-flex justify-content-between">
                            <button class="btn btn-sm btn-success" onclick="onEdit(this)">Edit</button>
                            <button class="btn btn-sm btn-danger" onclick = "onRemove(this)">Delete</button>
                        </div>
                    </div>
            </div>`
        
    });

    const cardcontainer =document.getElementById('cardcontainer')
    cardcontainer.innerHTML = result;
    
}


function createnewcard(res){
    let div = document.createElement('div')
    div.className = `col-md-4 my-4`
    div.id =res.id
    div.innerHTML = ` <div class="card h-100">
                        <div class="card-header">
                            <h2>${res.title}</h2>
                        </div>
                        <div class="card-body">
                            <p>${res.blog}</p>
                        </div>
                        <div class="card-footer d-flex justify-content-between">
                            <button class="btn btn-sm btn-success" onclick="onEdit(this)">Edit</button>
                            <button class="btn btn-sm btn-danger" onclick = "onRemove(this)">Delete</button>
                        </div>
                    </div>`

    const cardcontainer =document.getElementById('cardcontainer')
    cardcontainer.prepend(div)
    inputform.reset()

}

function onEdit(ele){
    let EditId = ele.closest('.col-md-4').id
    localStorage.setItem('EditId',EditId)

    let EditObj = blogArr.find(b => b.id == EditId)

    title.value = EditObj.title
    blog.value = EditObj.blog

    addblog.classList.add('d-none')
    updateblog.classList.remove('d-none')

    inputform.scrollIntoView({
        behavior : "smooth",
        block : 'start'
    })
}



function updateonui(res){
    let div = document.getElementById(res.id)

    div.innerHTML =`<div class="card h-100">
                        <div class="card-header">
                            <h2>${res.title}</h2>
                        </div>
                        <div class="card-body">
                            <p>${res.blog}</p>
                        </div>
                        <div class="card-footer d-flex justify-content-between">
                            <button class="btn btn-sm btn-success" onclick="onEdit(this)">Edit</button>
                            <button class="btn btn-sm btn-danger" onclick = "onRemove(this)">Delete</button>
                        </div>
                    </div>`
        
    
    addblog.classList.remove('d-none')
    updateblog.classList.add('d-none')

    inputform.reset()

    div.scrollIntoView({
        behavior :'smooth',
        block : 'center'
    })

    div.classList.add('highlight')

    setTimeout(() => {
        div.classList.remove('highlight')
    }, 4000);
}

function onRemove(ele){
    let removeId = ele.closest('.col-md-4').id
    getconfirmation(`Are You Sure You Want To Remove with Id ${removeId}?`)
        .then((result) => {
            if (result.isConfirmed) {
                spinner.classList.remove('d-none')
                let removeUrl = `${base_url}/blogs/${removeId}`

                fetch(removeUrl,{
                    method : "DELETE",
                    null : null,
                    headers :{
                        "Content-Type" : "Application/json",
                        Auth  :"Token"
                    }
             
                })
                .then(res=> res.json())
                .then(data => {
                    document.getElementById(removeId).remove()

                    snackbar(data.message,'success')
                })
                .catch(err =>{
                    snackbar(err,'error')
                })
                .finally(() =>{
                    spinner.classList.add('d-none')
                })
            }
        });
}




inputform.addEventListener('submit',(ele)=>{
    spinner.classList.remove('d-none')
    ele.preventDefault()

    let newobj = {
        title : title.value,
        blog : blog.value
    }


    let post_url = `${base_url}/blogs`

    fetch(post_url,{
        method : "POST",
        body : JSON.stringify(newobj),
        headers :{
            "Content-Type"  :"Application/json",
            Auth  :  "Token"
        }
    })
    .then(res => res.json())
    .then(res1=>{
        cl(res1)
        blogArr.unshift(res1.data)
        createnewcard(res1.data)
        snackbar(res1.message,'success')
    })
    .catch(err =>{
        snackbar(err,'error')
    })
    .finally(()=>{
        spinner.classList.add('d-none')
    })

})


updateblog.addEventListener('click',()=>{
    spinner.classList.remove('d-none')
     let updateId = localStorage.getItem('EditId')

    let UpdateObj ={
        title : title.value,
        blog : blog.value,
        id : updateId
    }

    cl(UpdateObj)
    let updateUrl = `${base_url}/blogs/${updateId}`
    fetch(updateUrl,{
        method : "PUT",
        body : JSON.stringify(UpdateObj),
        headers: {
            "Content-Type": "application/json",
            Auth: "Token"
}
    })
    .then(res =>{
        return res.json()
    })
    .then(res1 =>{
        updateonui(res1.data)
    })
    .catch(err => snackbar(err,'error'))
    .finally(()=> spinner.classList.add('d-none'))
})
