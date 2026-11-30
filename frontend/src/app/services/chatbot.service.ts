import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface ChatbotRequest {
  message: string;
  history: ChatMessage[];
}

export interface ChatbotResponse {
  reply: string;
  model: string;
}

@Injectable({
  providedIn: 'root'
})
export class ChatbotService {
  private readonly apiUrl = `${environment.apiUrl}/chatbot`;

  constructor(private http: HttpClient) {}

  sendMessage(message: string, history: ChatMessage[]): Observable<ChatbotResponse> {
    const payload: ChatbotRequest = { message, history };
    return this.http.post<ChatbotResponse>(this.apiUrl, payload);
  }
}