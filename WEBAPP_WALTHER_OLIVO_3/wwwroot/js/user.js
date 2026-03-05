let editingPostId = null;
let deletingPostId = null;
function deleteUser(id) {

    deletingPostId = id;

    console.log("hola desde el btn eliminar")

    new bootstrap.Modal(document.getElementById('deleteModal')).show();
}

function confirmDelete() {

    $.ajax({
        url: `/api/post/delete/${deletingPostId}`,
        type: "DELETE",
        success: function () {
            loadPost();
            bootstrap.Modal.getInstance(document.getElementById('deleteModal')).hide();
            showAlert("Post eliminado correctamente", "success");
        },
        error: function () {
            showAlert("Error eliminando post", "danger");
        }
    });
}

let inputSearch = '';
let search = '';
    


function onSearch() {
    inputSearch = document.getElementById("search");
    search = inputSearch.value;
    console.log("search", search);

    if (search.trim() != '' || search != null) {
        console.log("llamando a loadPost()");
            loadPost();
        }
    }


    function loadPost() {
        $.ajax({
            url: '/api/post',
            type: 'GET',
            data: {
            //    page: 1,
            //    size: 10,
                search: search
            },
            success: function (resp) {
                console.log("resp.results", resp);
                renderTableBody(resp);

                console.log("resp", resp)
            },
            error: function (err) {
                console.error("error", err)
            }
        })
}
function renderTableBody(data) {

    let rows = "";

    if (data.leght == 0) {
        rows = `
            <tr>
                <td colspan="12" class="text-muted">
                    No se encontraron registros
                </td>
            </tr>
        `;
    }

    data.forEach(user => {

        rows += `
            <tr id="row-${user.id}">
                <td>${user.id}</td>
                <td>${user.userName}</td>
                <td>${user.title}</td>
                <td>${user.body}</td>
                <td>
                    <button class="btn btn-sm btn-warning me-1"
                        >
                        Editar
                    </button>
                    <button class="btn btn-sm btn-danger"
                          onclick="deleteUser(${user.id})">
                        Eliminar
                    </button>
                </td>
            </tr>
        `;
    });

    document.querySelector("#tableUsers tbody").innerHTML = rows;

}

function showAlert(message, type) {

    const alertHtml = `
        <div class="alert alert-${type} alert-dismissible fade show position-fixed top-0 end-0 m-3 shadow"
             role="alert" style="z-index:9999;">
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `;

    $("body").append(alertHtml);

    setTimeout(() => $(".alert").alert('close'), 3000);
}

document.addEventListener("DOMContentLoaded", function () {

    loadPost();

   

});
function openCreateModal() {

    editingPostId = null;

    document.getElementById("modalTitle").innerText = "Nuevo Post";
    document.getElementById("userForm").reset();

    $("#idContainer").addClass("d-none");

    new bootstrap.Modal(document.getElementById('userModal')).show();
    loadUsers();
}

function loadUsers() {
    const $select = $('#userSelect');

    $.ajax({
        url: '/api/user',
        type: 'GET',
        success: function (resp) {
            console.log("Usuarios recibidos:", resp);

            $select.empty().append('<option value="">Seleccione un usuario...</option>');

            resp.forEach(function (user) {
                const textConcatenado = user.id + " - " + user.name;

                $select.append($('<option>', {
                    value: user.id,
                    text: textConcatenado
                }));
            });
        },
        error: function (err) {
            console.error("Error al cargar usuarios", err);
        }
    });
}

function validateForm() {
    const userIdVal = userId.value.trim();
    const titleVal = title.value.trim();
    const bodyVal = body.value.trim();

    if (!userIdVal || isNaN(userIdVal) || parseInt(userIdVal) < 1) {
        showAlert("userId es requerido y debe ser un número entero mayor o igual a 1.", "danger");
        return false;
    }

    if (titleVal.length < 3 || titleVal.length > 100) {
        showAlert("Title es requerido y debe tener entre 3 y 100 caracteres.", "danger");
        return false;
    }

    if (bodyVal.length < 10 || bodyVal.length > 2000) {
        showAlert("Body es requerido y debe tener entre 10 y 2000 caracteres.", "danger");
        return false;
    }

    return true;
}

function saveUser() {

    if (!validateForm()) return;

    const post = {
        userId: userId.value.trim(),
        title: title.value.trim(),
        body: body.value.trim(),
    };

    let url = editingPostId
        ? `/post/edit/${editingPostId}`
        : `/post/create`;

    let method = editingPostId ? "PUT" : "POST";

    $.ajax({
        url: url,
        type: method,
        contentType: "application/json",
        data: JSON.stringify(user),
        success: function (response) {

            if (editingPostId) {
                updateRow(response);
                showAlert("Usuario actualizado correctamente", "success");
            } else {
                addRow(response);
                showAlert("Usuario creado correctamente", "success");
            }

            bootstrap.Modal.getInstance(document.getElementById('userModal')).hide();
        },
        error: function (xhr) {
            showAlert("Error: " + xhr.responseText, "danger");
        }
    });
}