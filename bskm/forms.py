from allauth.account.forms import SignupForm, ResetPasswordForm
from django import forms
from bskm.models import Entry
from django.utils.translation import gettext
from captcha.fields import CaptchaField, CaptchaTextInput


class EntryForm(forms.ModelForm):
    class Meta:
        model = Entry
        fields = ['entry_class', 'entry_type', 'entry_gender', 'club', 'first_name', 'last_name', 'year_of_birth', 'first_name_2', 'last_name_2', 'year_of_birth_2']

    def clean(self):
        cleaned_data = super(EntryForm, self).clean()
        if Entry.EntryClass(cleaned_data['entry_class']).name[1] == '2':
            if not cleaned_data['first_name_2']:
                self.add_error('first_name_2', gettext('This field is required.'))
            if not cleaned_data['last_name_2']:
                self.add_error('last_name_2', gettext('This field is required.'))
            if not cleaned_data['year_of_birth_2']:
                self.add_error('year_of_birth_2', gettext('This field is required.'))
        else:
            if cleaned_data['first_name_2']:
                self.add_error('first_name_2', f'Dieses Feld darf nicht gesetzt sein, wenn {Entry.EntryClass(cleaned_data['entry_class']).label} ausgewählt ist.')
            if cleaned_data['last_name_2']:
                self.add_error('last_name_2', f'Dieses Feld darf nicht gesetzt sein, wenn {Entry.EntryClass(cleaned_data['entry_class']).label} ausgewählt ist.')
            if cleaned_data['year_of_birth_2']:
                self.add_error('year_of_birth_2', f'Dieses Feld darf nicht gesetzt sein, wenn {Entry.EntryClass(cleaned_data['entry_class']).label} ausgewählt ist.')


class EntryDeleteForm(forms.ModelForm):
    class Meta:
        model = Entry
        fields = ['entry_class', 'entry_type', 'entry_gender', 'club', 'first_name', 'last_name', 'year_of_birth', 'first_name_2', 'last_name_2', 'year_of_birth_2']
        widgets = {
            'entry_class': forms.Select(attrs={'disabled': 'disabled'}),
            'entry_type': forms.Select(attrs={'disabled': 'disabled'}),
            'entry_gender': forms.Select(attrs={'disabled': 'disabled'}),
            'club': forms.TextInput(attrs={'disabled': 'disabled'}),
            'first_name': forms.TextInput(attrs={'disabled': 'disabled'}),
            'last_name': forms.TextInput(attrs={'disabled': 'disabled'}),
            'year_of_birth': forms.TextInput(attrs={'disabled': 'disabled'}),
            'first_name_2': forms.TextInput(attrs={'disabled': 'disabled'}),
            'last_name_2': forms.TextInput(attrs={'disabled': 'disabled'}),
            'year_of_birth_2': forms.TextInput(attrs={'disabled': 'disabled'}),
        }


class CaptchaSignupForm(SignupForm):
    captcha = CaptchaField(widget=CaptchaTextInput(attrs={'placeholder': 'Captcha'}))
    field_order = ['email', 'username', 'password1', 'password2', 'captcha']


class CaptchaResetPasswordForm(ResetPasswordForm):
    captcha = CaptchaField(widget=CaptchaTextInput(attrs={'placeholder': 'Captcha'}))
    field_order = ['email', 'captcha']
