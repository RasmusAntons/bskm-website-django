from django.urls import path, include
from . import views

urlpatterns = [
    path('', views.index, name='index'),
    path('info', views.info, name='info'),
    path('track', views.track, name='track'),
    path('multimedia', views.multimedia, name='multimedia'),
    path('results', views.results, name='results'),
    path('entry', views.entry_index, name='entry_index'),
    path('entry/howto', views.entry_howto, name='entry_howto'),
    path('entry/new', views.entry_new, name='entry_new'),
    path('entry/edit/<uuid:entry_id>', views.entry_edit, name='entry_edit'),
    path('entry/delete/<uuid:entry_id>', views.entry_delete, name='entry_delete'),
    path('entry/list', views.entry_list, name='entry_list'),
    path('entry/export', views.entry_export, name='entry_export'),
    path('contact', views.contact, name='contact'),
]
