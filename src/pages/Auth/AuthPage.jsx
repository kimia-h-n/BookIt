
import { useState } from 'react';
import AuthForm from '../../components/Form/AuthForm';
import './AuthPage.css';

export default function AuthPage() {
    const [mode, setMode] = useState('login');

    return (
        <main className="authPage">
            <div className="authCard">

                <div className="authTabs">
                    <button
                        className={mode === 'login' ? 'active' : ''}
                        onClick={() => setMode('login')}>
                        Sign in
                    </button>

                    <button
                        className={mode === 'register' ? 'active' : ''}
                        onClick={() => setMode('register')} >
                        Create account
                    </button>
                </div>

                <AuthForm key={mode} mode={mode} />

                <p className="authSwitch">
                    {mode === 'login'
                        ? "Don't have an account?"
                        : 'Already have an account?'
                    }

                    <button
                        type="button"
                        onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
                    >
                        {mode === 'login' ? 'Create account' : 'Sign in'}
                    </button>
                </p>
            </div>
        </main>
    );
}
